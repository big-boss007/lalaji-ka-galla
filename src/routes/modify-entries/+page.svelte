<script>
  import { transactions } from '$lib/stores/transactions.js';
  import AdminTransactionItem from '$lib/components/AdminTransactionItem.svelte';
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
  let currentPage = 1;

  // Reactive calculation of all transactions with running balances
  $: allTransactionsWithRunningBalance = (() => {
    const reversedTransactions = [...$transactions].reverse(); // Oldest first for calculation
    let runningBal = 0;
    const processed = reversedTransactions.map(tx => {
      if (tx.type === 'add') {
        runningBal += tx.amount;
      } else {
        runningBal -= tx.amount;
      }
      return { ...tx, runningBalanceAfter: runningBal };
    });
    return processed.reverse(); // Reverse back to newest first for display
  })();

  // Reactive calculation for paginated transactions
  $: paginatedTransactions = (() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return allTransactionsWithRunningBalance.slice(startIndex, endIndex);
  })();

  $: totalPages = Math.ceil(allTransactionsWithRunningBalance.length / ITEMS_PER_PAGE);

  function nextPage() {
    if (currentPage < totalPages) {
      currentPage++;
    }
  }

  function prevPage() {
    if (currentPage > 1) {
      currentPage--;
    }
  }

  // Reset to page 1 if transactions change significantly
  $: if ($transactions && currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
  } else if ($transactions && totalPages === 0) {
    currentPage = 1;
  }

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
      alert('No transactions to download.');
      return;
    }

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
      const workbook = XLSX.read(fileData, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      importTotalRows = jsonData.length;

      if (importTotalRows === 0) {
        alert('File is empty');
        return;
      }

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
      alert('Could not read file. Please check the file format.');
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
  <title>Modify Entries - Lalaji Ka Galla</title>
</svelte:head>

<div class="screen-title-container">
  <h1>Modify Entries</h1>
</div>

<div class="admin-page-container card"> 
  <h2>All Transactions</h2>

  {#if allTransactionsWithRunningBalance.length === 0}
    <p class="no-transactions">No transactions recorded yet.</p>
  {:else}
    <ul class="transaction-list-admin">
      {#each paginatedTransactions as tx (tx.id)}
        <AdminTransactionItem
          transaction={tx}
          runningBalance={tx.runningBalanceAfter}
          on:edit={openEditModal}
        />
      {/each}
    </ul>
    {#if totalPages > 1}
      <div class="pagination-controls">
        <button class="btn-pagination" on:click={prevPage} disabled={currentPage === 1}>Previous</button>
        <span>Page {currentPage} of {totalPages}</span>
        <button class="btn-pagination" on:click={nextPage} disabled={currentPage === totalPages}>Next</button>
      </div>
    {/if}
  {/if}
  <div class="export-import-section">
    <button class="btn-export" on:click={downloadExcel}>Export</button>
    <button class="btn-import" on:click={handleImportClick}>Import</button>
    <input type="file" id="import-file-input" accept=".xlsx,.csv" style="display: none;" on:change={handleFileSelect} />
  </div>
</div>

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
  <ImportProgressModal
    progress={importProgress}
  />
{/if}

<style>
  .screen-title-container {
    text-align: center;
    margin-bottom: 20px; 
    margin-top: 20px; /* Add some top margin as well */
  }
  .screen-title-container h1 {
    font-size: 2rem; 
    color: #1c1c1e;
    margin: 0; 
    font-weight: 700; /* Make it a bit bolder */
  }
  .admin-page-container { /* This already has .card styles from app.css if applied globally */
    padding: 20px;
    max-width: 900px; 
    margin: 0 auto 20px auto; /* Adjust margin to account for screen title */
    /* background-color: #fff; Already in .card */
    /* border-radius: 8px; Already in .card */
    /* box-shadow: 0 2px 10px rgba(0,0,0,0.1); Already in .card */
  }
  .admin-page-container h2 { /* Style for "All Transactions" */
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-top: 0;
    margin-bottom: 20px;
    color: #333;
  }
  .transaction-list-admin {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .no-transactions {
    text-align: center;
    color: #777;
    padding: 30px 0;
    font-style: italic;
  }
  .pagination-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    padding-top: 15px;
    border-top: 1px solid #eee;
  }
  .btn-pagination {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  .btn-pagination:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
  .pagination-controls span {
    font-size: 0.9rem;
    color: #555;
  }
  .export-import-section {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #eee;
    display: flex;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
  }
  .btn-export,
  .btn-import {
    padding: 10px 20px;
    font-size: 1rem;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    min-width: 100px;
  }
  .btn-export {
    background-color: #007bff;
  }
  .btn-export:hover {
    background-color: #0056b3;
  }
  .btn-import {
    background-color: #28a745;
  }
  .btn-import:hover {
    background-color: #218838;
  }
  @media (max-width: 400px) {
    .export-import-section {
      flex-direction: column;
    }
    .btn-export,
    .btn-import {
      width: 100%;
    }
  }
</style>
