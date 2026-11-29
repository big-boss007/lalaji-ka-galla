<script>
  import { createEventDispatcher } from 'svelte';
  import { transactions } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';
  import CategoryChips from './CategoryChips.svelte';
  import NoteCounters from './NoteCounters.svelte';
  import Parchi from './Parchi.svelte';
  import { suggestCategory } from '$lib/utils/categorySuggestions.js';

  /**
   * @typedef {import('$lib/stores/transactions.js').Transaction} Transaction
   */

  /** @type {Transaction | null} */
  export let transactionToEdit = null;

  // Form state
  let amountInput = '';
  let date = '';
  let description = '';
  let selectedCategoryId = null;
  let suggestedCategoryId = null;
  let type = 'add';

  // Denomination state
  let denom500Qty = '';
  let denom200Qty = '';
  let denom100Qty = '';

  let formError = '';
  let denominationError = '';

  const dispatch = createEventDispatcher();

  // Initialize form when transactionToEdit changes
  $: if (transactionToEdit) {
    date = transactionToEdit.date;
    description = transactionToEdit.description || '';
    selectedCategoryId = transactionToEdit.categoryId || null;
    suggestedCategoryId = null;
    type = transactionToEdit.type;

    denom500Qty = transactionToEdit.denom500 ? String(transactionToEdit.denom500) : '';
    denom200Qty = transactionToEdit.denom200 ? String(transactionToEdit.denom200) : '';
    denom100Qty = transactionToEdit.denom100 ? String(transactionToEdit.denom100) : '';

    formError = '';
    denominationError = '';

    const initialNumericAmount = parseFloat(String(transactionToEdit.amount)) || 0;
    if (initialNumericAmount > 0) {
      const numericStr = String(initialNumericAmount);
      if (numericStr.length <= 3) {
        amountInput = numericStr;
      } else {
        const lastThree = numericStr.substring(numericStr.length - 3);
        const otherNumbers = numericStr.substring(0, numericStr.length - 3);
        amountInput = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
      }
    } else {
      amountInput = '';
    }
    validateDenominations(); // keep the notes saved on the entry

  } else {
    amountInput = '';
    date = '';
    description = '';
    selectedCategoryId = null;
    suggestedCategoryId = null;
    type = 'add';
    denom500Qty = '';
    denom200Qty = '';
    denom100Qty = '';
    formError = '';
    denominationError = '';
  }

  /** @param {Event & { currentTarget: HTMLInputElement }} event */
  function formatInputAmount(event) {
    const inputElement = event.currentTarget;
    let originalValue = inputElement.value;
    let cursorPos = inputElement.selectionStart || 0;
    
    const commasBeforeCursorOriginal = (originalValue.substring(0, cursorPos).match(/,/g) || []).length;
    let numericValue = originalValue.replace(/[^0-9]/g, '');

    if (numericValue === '') {
      amountInput = '';
      autoCalculateDenominations(0); 
      return;
    }

    let formattedValue;
    if (numericValue.length <= 3) {
      formattedValue = numericValue;
    } else {
      const lastThree = numericValue.substring(numericValue.length - 3);
      const otherNumbers = numericValue.substring(0, numericValue.length - 3);
      formattedValue = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
    }
    
    const previousAmountInput = amountInput;
    amountInput = formattedValue;

    if (formattedValue !== previousAmountInput) {
        const mainAmountNum = parseFloat(numericValue) || 0;
        if (typeof document !== 'undefined' && document.activeElement && !['edit-denom500', 'edit-denom200', 'edit-denom100'].includes(document.activeElement.id)) {
            autoCalculateDenominations(mainAmountNum);
        } else if (typeof document === 'undefined' || !document.activeElement) {
            autoCalculateDenominations(mainAmountNum);
        }
    }

    Promise.resolve().then(() => {
      if (inputElement && inputElement.value === formattedValue) {
        const newCursorPos = cursorPos + (formattedValue.length - originalValue.length);
        const finalCursorPos = Math.max(0, Math.min(newCursorPos, formattedValue.length));
        try {
            inputElement.setSelectionRange(finalCursorPos, finalCursorPos);
        } catch (e) { /* console.warn("Could not set cursor position:", e); */ }
      }
    });
  }

  /** 
   * @param {number} totalAmount 
   * @param {500 | 200 | 100 | null} [fixedDenom=null]
   * @param {number} [fixedQty=0] 
   */
  function autoCalculateDenominations(totalAmount, fixedDenom = null, fixedQty = 0) {
    if (isNaN(totalAmount) || totalAmount < 0) {
      denom500Qty = ''; denom200Qty = ''; denom100Qty = '';
      validateDenominations(); return;
    }
    if (totalAmount === 0) {
      denom500Qty = ''; denom200Qty = ''; denom100Qty = '';
      validateDenominations(); return;
    }

    let remainingAmount = totalAmount;
    let d500 = 0, d200 = 0, d100 = 0;

    if (fixedDenom === 500) {
      d500 = fixedQty; remainingAmount -= d500 * 500;
      if(remainingAmount < 0) remainingAmount = 0;
      d200 = Math.floor(remainingAmount / 200); remainingAmount %= 200;
      d100 = Math.floor(remainingAmount / 100);
    } else if (fixedDenom === 200) {
      d500 = parseInt(String(denom500Qty)) || 0; remainingAmount -= d500 * 500;
      if(remainingAmount < 0) remainingAmount = 0;
      d200 = fixedQty; remainingAmount -= d200 * 200;
      if(remainingAmount < 0) remainingAmount = 0;
      d100 = Math.floor(remainingAmount / 100);
    } else if (fixedDenom === 100) {
      d500 = parseInt(String(denom500Qty)) || 0; 
      d200 = parseInt(String(denom200Qty)) || 0; 
      remainingAmount -= (d500 * 500) + (d200 * 200);
      if(remainingAmount < 0) remainingAmount = 0;
      d100 = fixedQty;
    } else {
      if (totalAmount % 100 !== 0) { // can't be made from ₹500/200/100 notes
        denom500Qty = ''; denom200Qty = ''; denom100Qty = '';
        validateDenominations(); return;
      }
      d500 = Math.floor(remainingAmount / 500); remainingAmount %= 500;
      d200 = Math.floor(remainingAmount / 200); remainingAmount %= 200;
      d100 = Math.floor(remainingAmount / 100);
    }
    
    denom500Qty = d500 > 0 ? String(d500) : '';
    denom200Qty = d200 > 0 ? String(d200) : '';
    denom100Qty = d100 > 0 ? String(d100) : '';
    validateDenominations();
  }

  function validateDenominations() {
    const mainAmount = parseFloat(amountInput.replace(/,/g, '')) || 0;
    const noNotes = !(parseInt(String(denom500Qty)) || 0) && !(parseInt(String(denom200Qty)) || 0) && !(parseInt(String(denom100Qty)) || 0);
    if (noNotes) {
      denominationError = ''; return; // notes are optional
    }
    const d500Val = (parseInt(String(denom500Qty)) || 0) * 500;
    const d200Val = (parseInt(String(denom200Qty)) || 0) * 200;
    const d100Val = (parseInt(String(denom100Qty)) || 0) * 100;
    const denominationSum = d500Val + d200Val + d100Val;
    if (denominationSum !== mainAmount) {
      denominationError = `Notes add up to ₹${denominationSum.toLocaleString('en-IN')}, but the amount is ₹${mainAmount.toLocaleString('en-IN')}. Change the notes, or clear them to save without notes.`;
    } else {
      denominationError = '';
    }
  }
  
  /** @param {500 | 200 | 100} denomType */
  function handleDenomChange(denomType) {
    const mainAmountNum = parseFloat(amountInput.replace(/,/g, '')) || 0;
    if (denomType === 500) autoCalculateDenominations(mainAmountNum, 500, parseInt(String(denom500Qty)) || 0);
    else if (denomType === 200) autoCalculateDenominations(mainAmountNum, 200, parseInt(String(denom200Qty)) || 0);
    else if (denomType === 100) validateDenominations();
  }

  /** @param {500 | 200 | 100} denomToReset */
  function resetSpecificDenomination(denomToReset) {
    const mainAmountNum = parseFloat(amountInput.replace(/,/g, '')) || 0;
    if (denomToReset === 500) { denom500Qty = ''; autoCalculateDenominations(mainAmountNum, 500, 0); }
    else if (denomToReset === 200) { denom200Qty = ''; autoCalculateDenominations(mainAmountNum, 200, 0); }
    else if (denomToReset === 100) { denom100Qty = ''; validateDenominations(); }
  }

  // Category suggestion with debounce for better UX
  let suggestionTimeout = null;

  function handleDescriptionInput() {
    // Clear previous timeout
    if (suggestionTimeout) {
      clearTimeout(suggestionTimeout);
    }

    // Debounce suggestion - trigger after user stops typing for 500ms
    suggestionTimeout = setTimeout(() => {
      if (description && description.trim()) {
        suggestedCategoryId = suggestCategory(description);
      } else {
        suggestedCategoryId = null;
      }
    }, 500);
  }

  function handleSubmit() {
    formError = '';
    validateDenominations();

    if (denominationError) {
      formError = denominationError;
      return;
    }
    if (!transactionToEdit) return;

    const parsedAmount = parseFloat(amountInput.replace(/,/g, ''));
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      formError = 'Please enter a valid positive amount.';
      return;
    }
    
    const d500 = denom500Qty !== '' ? parseInt(denom500Qty) : undefined;
    const d200 = denom200Qty !== '' ? parseInt(denom200Qty) : undefined;
    const d100 = denom100Qty !== '' ? parseInt(denom100Qty) : undefined;

    transactions.editTransaction(transactionToEdit.id, {
      amount: Math.floor(parsedAmount),
      date,
      description,
      categoryId: selectedCategoryId,
      type: /** @type {'add' | 'subtract'} */ (type),
      denom500: d500,
      denom200: d200,
      denom100: d100,
    });
    closeModal();
  }

  function closeModal() {
    dispatch('close');
  }
</script>

{#if transactionToEdit}
  <Parchi title="Edit entry" on:close={closeModal}>
    <form on:submit|preventDefault={handleSubmit}>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="edit-amount">Amount (₹) <span class="required" aria-hidden="true">*</span></label>
          <input type="text" inputmode="numeric" id="edit-amount" class="amount-input" class:invalid={!!formError && !denominationError} bind:value={amountInput} on:input={formatInputAmount} required />
        </div>
        <div class="field">
          <label class="lbl" for="edit-type">Type</label>
          <select id="edit-type" bind:value={type}>
            <option value="add">+ Jama (Credit)</option>
            <option value="subtract">− Naam (Debit)</option>
          </select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="edit-date">Date <span class="required" aria-hidden="true">*</span></label>
          <input type="date" id="edit-date" bind:value={date} required />
        </div>
        <div class="field">
          <label class="lbl" for="edit-description">Description</label>
          <input type="text" id="edit-description" bind:value={description} on:input={handleDescriptionInput} />
        </div>
      </div>

      <CategoryChips bind:selectedCategoryId bind:suggestedCategoryId />

      <NoteCounters
        idPrefix="edit-"
        bind:d500={denom500Qty}
        bind:d200={denom200Qty}
        bind:d100={denom100Qty}
        error={denominationError}
        on:change={(e) => handleDenomChange(e.detail)}
        on:reset={(e) => resetSpecificDenomination(e.detail)}
      />

      {#if formError && !denominationError}
        <p class="errbox" role="alert">{formError}</p>
      {/if}

      <button type="submit" class="btn btn-primary btn-block" disabled={!!denominationError}>Save changes</button>
    </form>
  </Parchi>
{/if}
