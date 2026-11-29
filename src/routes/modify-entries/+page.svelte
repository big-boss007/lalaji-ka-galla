<script>
  import { transactions } from '$lib/stores/transactions.js';
  import TransactionItem from '$lib/components/TransactionItem.svelte';
  import EmptyLedger from '$lib/components/EmptyLedger.svelte';
  import { withRunningBalance } from '$lib/utils/runningBalance.js';
  import { onDestroy } from 'svelte';
  import EditTransactionModal from '$lib/components/EditTransactionModal.svelte';
  import ImportSummaryModal from '$lib/components/ImportSummaryModal.svelte';
  import ImportProgressModal from '$lib/components/ImportProgressModal.svelte';
  import { browser } from '$app/environment';
  import { get } from 'svelte/store';
  import { formatDisplayDate } from '$lib/utils/formatDate.js'; // Import date formatter
  import { getCategoryById, getCategoryByName } from '$lib/constants/categories.js';

  /**
   * @typedef {import('$lib/stores/transactions.js').Transaction} Transaction
   */

  let showEditModal = false;
  /** @type {Transaction | null} */
  let transactionToEdit = null;

  // Import state
  let showImportSummary = false;
  let showImportProgress = false;
  let importFileName = '';
  let importTotalRows = 0;
  let importValidRows = 0;
  let importInvalidRows = 0;
  let importProgress = 0;
  let importCompletedSuccessfully = false;
  /** @type {Array<any>} */
  let rowsToImport = [];
  /** @type {Array<{rowNumber: number, errors: string[], rowData: any}>} */
  let invalidRowsWithErrors = [];

  const ITEMS_PER_PAGE = 6;
  const UNDO_MS = 6000;
  let currentPage = 1;
  /** Short message shown above the list (export/import problems). */
  let notice = '';

  // ---- Strike out with undo -------------------------------------------
  // A deleted entry stays on the page, struck through, for UNDO_MS; the
  // delete is only written to the store when that time runs out, when
  // another entry is struck, or when the user leaves this screen.
  /** @type {Transaction | null} */
  let struck = null;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let undoTimer;

  function commitStrike() {
    clearTimeout(undoTimer);
    if (struck) transactions.deleteTransaction(struck.id);
    struck = null;
  }

  /** @param {CustomEvent<Transaction>} event */
  function strikeOut(event) {
    commitStrike();
    struck = event.detail;
    undoTimer = setTimeout(commitStrike, UNDO_MS);
  }

  function undoStrike() {
    clearTimeout(undoTimer);
    struck = null;
  }

  onDestroy(commitStrike);

  $: entries = withRunningBalance($transactions, struck?.id ?? null);
  $: liveCount = entries.length - (struck ? 1 : 0);
  $: totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  $: if (currentPage > totalPages) currentPage = Math.max(1, totalPages);
  $: pageEntries = entries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  /** @param {CustomEvent<Transaction>} event */
  function openEditModal(event) {
    transactionToEdit = event.detail;
    showEditModal = true;
  }

  function closeEditModal() {
    showEditModal = false;
    transactionToEdit = null; // Clear it after modal closes
  }

  async function downloadExcel() {
    if (!browser) return; 

    const XLSX = await import('xlsx');
    const { utils, writeFile: writeFileXLSX } = XLSX;

    const currentTransactions = get(transactions); 
    if (currentTransactions.length === 0) {
      notice = 'There are no entries to export yet.';
      return;
    }
    notice = '';

    const dataForSheet = currentTransactions.map(/** @param {Transaction} tx */ tx => {
      const category = tx.categoryId ? getCategoryById(tx.categoryId) : null;
      return {
        Date: formatDisplayDate(tx.date), // Use DD MMM YYYY format
        Description: tx.description,
        Amount: tx.type === 'add' ? tx.amount : -tx.amount,
        Type: tx.type === 'add' ? 'Credit' : 'Debit',
        Category: category ? category.name : '',
        '₹500 Notes': tx.denom500 || 0,
        '₹200 Notes': tx.denom200 || 0,
        '₹100 Notes': tx.denom100 || 0,
        ID: tx.id
      };
    });

    const worksheet = utils.json_to_sheet(dataForSheet);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, 'Transactions');

    worksheet['!cols'] = [
      { wch: 12 }, // Date
      { wch: 40 }, // Description
      { wch: 15 }, // Amount
      { wch: 10 }, // Type
      { wch: 12 }, // Category
      { wch: 12 }, // ₹500 Notes
      { wch: 12 }, // ₹200 Notes
      { wch: 12 }, // ₹100 Notes
      { wch: 38 }  // ID
    ];

    writeFileXLSX(workbook, 'LalajiKaGalla_Transactions.xlsx'); // Updated filename
  }

  function handleImportClick() {
    const fileInput = document.getElementById('import-file-input');
    if (fileInput) {
      fileInput.click();
    }
  }

  async function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    importFileName = file.name;

    try {
      const XLSX = await import('xlsx');
      const fileData = await readFileAsBinary(file);
      // raw: keep CSV cells as text, so "29 Nov 2026" isn't turned into a date number
      const workbook = XLSX.read(fileData, { type: 'binary', raw: true });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      importTotalRows = jsonData.length;

      if (importTotalRows === 0) {
        notice = `${file.name} has no rows to import.`;
        event.target.value = '';
        return;
      }
      notice = '';

      // Validate all rows
      const validationResult = validateAndPrepareRows(jsonData);
      importValidRows = validationResult.validRows.length;
      importInvalidRows = validationResult.invalidRows.length;
      rowsToImport = validationResult.validRows;
      invalidRowsWithErrors = validationResult.invalidRows;

      // Show pre-import summary
      showImportSummary = true;
      importCompletedSuccessfully = false;
    } catch (error) {
      console.error('Error parsing file:', error);
      notice = `Couldn't read ${file.name}. Use an .xlsx or .csv file with Date, Description, Amount and Type columns.`;
    }

    // Reset file input
    event.target.value = '';
  }

  function readFileAsBinary(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsBinaryString(file);
    });
  }

  function validateAndPrepareRows(rows) {
    const validRows = [];
    const invalidRows = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const validation = validateRow(row);
      if (validation.isValid) {
        validRows.push(prepareRowForImport(row));
      } else {
        invalidRows.push({
          rowNumber: i + 1, // 1-based row number
          errors: validation.errors,
          rowData: row
        });
      }
    }

    return { validRows, invalidRows };
  }

  function validateRow(row) {
    const errors = [];

    // Check required columns
    if (!row.Date) {
      errors.push('Missing Date');
    } else if (!isValidDateFormat(row.Date)) {
      errors.push('Invalid Date format');
    }

    if (row.Amount === undefined || row.Amount === null || row.Amount === '') {
      errors.push('Missing Amount');
    } else if (isNaN(Number(row.Amount))) {
      errors.push('Invalid Amount');
    }

    if (!row.Type) {
      errors.push('Missing Type');
    } else if (row.Type !== 'Credit' && row.Type !== 'Debit') {
      errors.push('Invalid Type (must be Credit or Debit)');
    }

    if (row.Description === undefined || row.Description === null) {
      errors.push('Missing Description');
    }

    // Validate denominations if present
    if (row['₹500 Notes'] !== undefined && (isNaN(Number(row['₹500 Notes'])) || Number(row['₹500 Notes']) < 0)) {
      errors.push('Invalid ₹500 Notes');
    }
    if (row['₹200 Notes'] !== undefined && (isNaN(Number(row['₹200 Notes'])) || Number(row['₹200 Notes']) < 0)) {
      errors.push('Invalid ₹200 Notes');
    }
    if (row['₹100 Notes'] !== undefined && (isNaN(Number(row['₹100 Notes'])) || Number(row['₹100 Notes']) < 0)) {
      errors.push('Invalid ₹100 Notes');
    }

    return { isValid: errors.length === 0, errors };
  }

  function isValidDateFormat(dateStr) {
    // Check if date matches DD MMM YYYY format (e.g., "23 Jan 2026")
    const regex = /^\d{1,2}\s[A-Za-z]{3}\s\d{4}$/;
    if (!regex.test(dateStr)) return false;

    const parts = dateStr.split(' ');
    const day = parseInt(parts[0], 10);
    const monthStr = parts[1];
    const year = parseInt(parts[2], 10);

    if (day < 1 || day > 31) return false;
    if (year < 1900 || year > 2100) return false;

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIndex = months.indexOf(monthStr);
    if (monthIndex === -1) return false;

    return true;
  }

  function parseDate(dateStr) {
    // Parse "DD MMM YYYY" format to "YYYY-MM-DD"
    const parts = dateStr.split(' ');
    const day = parts[0].padStart(2, '0');
    const monthStr = parts[1];
    const year = parts[2];

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIndex = months.indexOf(monthStr);
    const month = String(monthIndex + 1).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  function prepareRowForImport(row) {
    // Handle category - match by name (case-insensitive)
    let categoryId = null;
    if (row.Category && row.Category !== '') {
      const category = getCategoryByName(row.Category);
      if (category) {
        categoryId = category.id;
      }
    }

    return {
      date: parseDate(row.Date),
      description: row.Description || '',
      amount: Math.abs(Number(row.Amount)),
      type: row.Type === 'Credit' ? 'add' : 'subtract',
      categoryId,
      denom500: row['₹500 Notes'] ? Number(row['₹500 Notes']) : 0,
      denom200: row['₹200 Notes'] ? Number(row['₹200 Notes']) : 0,
      denom100: row['₹100 Notes'] ? Number(row['₹100 Notes']) : 0
    };
  }

  function handleImportConfirm() {
    showImportSummary = false;
    showImportProgress = true;
    importProgress = 0;

    importWithProgress();
  }

  function handleImportCancel() {
    showImportSummary = false;
    rowsToImport = [];
    invalidRowsWithErrors = [];
  }

  function importWithProgress() {
    const total = rowsToImport.length;
    let imported = 0;

    // Process in batches to allow UI updates
    function processBatch() {
      const batchSize = 10;
      const endIndex = Math.min(imported + batchSize, total);

      for (let i = imported; i < endIndex; i++) {
        transactions.addTransaction(rowsToImport[i]);
        imported++;
      }

      importProgress = Math.round((imported / total) * 100);

      if (imported < total) {
        setTimeout(processBatch, 10);
      } else {
        // Import complete
        showImportProgress = false;
        importCompletedSuccessfully = true;
        showImportSummary = true;
        rowsToImport = [];
      }
    }

    processBatch();
  }

  function handleImportDone() {
    showImportSummary = false;
    importCompletedSuccessfully = false;
  }
</script>

<svelte:head>
  <title>Khata - Lalaji Ka Galla</title>
</svelte:head>

<div class="tools">
  <button type="button" class="btn btn-outline" on:click={downloadExcel}>↓ Export .xlsx</button>
  <button type="button" class="btn btn-outline" on:click={handleImportClick}>↑ Import</button>
  <input type="file" id="import-file-input" accept=".xlsx,.csv" hidden on:change={handleFileSelect} />
</div>

{#if notice}
  <p class="errbox" role="alert">{notice}</p>
{/if}

{#if entries.length === 0}
  <EmptyLedger title="Khata khaali hai">
    No entries yet. Add them on the Rokad screen, or import an Excel or CSV file.
  </EmptyLedger>
{:else}
  <h2 class="sec">All entries <small>{liveCount} {liveCount === 1 ? 'entry' : 'entries'}</small></h2>
  <ul class="entries">
    {#each pageEntries as tx (tx.id)}
      <TransactionItem
        transaction={tx}
        runningBalance={tx.runningBalanceAfter}
        editable
        struck={struck?.id === tx.id}
        on:edit={openEditModal}
        on:delete={strikeOut}
      />
    {/each}
  </ul>
  {#if totalPages > 1}
    <div class="pager">
      <button type="button" on:click={() => currentPage--} disabled={currentPage === 1}>‹ Pichhla</button>
      <b>{currentPage} of {totalPages}</b>
      <button type="button" on:click={() => currentPage++} disabled={currentPage === totalPages}>Agla ›</button>
    </div>
  {/if}
{/if}

{#if struck}
  <div class="toast" role="status">
    <span>Entry struck out · ₹{struck.amount.toLocaleString('en-IN')}</span>
    <button type="button" on:click={undoStrike}>Undo</button>
  </div>
{/if}

{#if showEditModal && transactionToEdit}
  <EditTransactionModal
    bind:transactionToEdit={transactionToEdit}
    on:close={closeEditModal}
  />
{/if}

{#if showImportSummary}
  <ImportSummaryModal
    fileName={importFileName}
    totalRows={importTotalRows}
    validRows={importValidRows}
    invalidRows={importInvalidRows}
    invalidRowsWithErrors={invalidRowsWithErrors}
    completed={importCompletedSuccessfully}
    on:confirm={handleImportConfirm}
    on:cancel={handleImportCancel}
    on:done={handleImportDone}
  />
{/if}

{#if showImportProgress}
  <ImportProgressModal progress={importProgress} fileName={importFileName} />
{/if}

<style>
  .tools {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 4px 0 6px;
  }

  .tools .btn {
    min-height: 40px;
    font-size: 15px;
  }

  .entries {
    list-style: none;
    margin: 0;
    padding: 0;
  }
</style>
