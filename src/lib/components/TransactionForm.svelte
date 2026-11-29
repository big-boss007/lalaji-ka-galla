<script>
  import { transactions } from '$lib/stores/transactions.js';
  import CategoryChips from './CategoryChips.svelte';
  import NoteCounters from './NoteCounters.svelte';
  import { suggestCategory } from '$lib/utils/categorySuggestions.js';

  let amountInput = ''; // Store raw input for amount
  let date = new Date().toISOString().split('T')[0]; // Default to today
  let description = '';
  let selectedCategoryId = null;
  let suggestedCategoryId = null;
  let formError = '';
  let denominationError = '';

  let denom500Qty = '';
  let denom200Qty = '';
  let denom100Qty = '';

  // $: console.log({ amountInput, denom500Qty, denom200Qty, denom100Qty });


  /**
   * Calculates denomination quantities based on total amount or a fixed denomination.
   * @param {number} totalAmount The total amount to denominate.
   * @param {500 | 200 | 100 | null} [fixedDenom=null] The denomination that was manually changed by user.
   * @param {number} [fixedQty=0] The quantity manually set for the fixedDenom.
   */
  function autoCalculateDenominations(totalAmount, fixedDenom = null, fixedQty = 0) {
    if (isNaN(totalAmount) || totalAmount <= 0) {
      denom500Qty = '';
      denom200Qty = '';
      denom100Qty = '';
      validateDenominations();
      return;
    }

    let remainingAmount = totalAmount;
    let d500 = 0;
    let d200 = 0;
    let d100 = 0;

    if (fixedDenom === 500) {
      d500 = fixedQty;
      remainingAmount -= d500 * 500;
      if (remainingAmount < 0) remainingAmount = 0; // Cannot have negative remainder
      
      d200 = Math.floor(remainingAmount / 200);
      remainingAmount %= 200;
      d100 = Math.floor(remainingAmount / 100);
    } else if (fixedDenom === 200) {
      // If 200 is fixed, 500 must have been set prior or is 0
      d500 = parseInt(String(denom500Qty)) || 0; // Keep existing 500 qty
      remainingAmount -= d500 * 500;
      if (remainingAmount < 0) remainingAmount = 0;

      d200 = fixedQty;
      remainingAmount -= d200 * 200;
      if (remainingAmount < 0) remainingAmount = 0;
      
      d100 = Math.floor(remainingAmount / 100);
    } else if (fixedDenom === 100) {
      // If 100 is fixed, 500 and 200 must have been set
      d500 = parseInt(String(denom500Qty)) || 0;
      d200 = parseInt(String(denom200Qty)) || 0;
      remainingAmount -= (d500 * 500) + (d200 * 200);
      if (remainingAmount < 0) remainingAmount = 0;
      
      d100 = fixedQty; // User sets this directly
    } else { // Initial calculation or main amount changed
      if (totalAmount % 100 !== 0) { // can't be made from ₹500/200/100 notes
        denom500Qty = '';
        denom200Qty = '';
        denom100Qty = '';
        validateDenominations();
        return;
      }
      d500 = Math.floor(remainingAmount / 500);
      remainingAmount %= 500;
      d200 = Math.floor(remainingAmount / 200);
      remainingAmount %= 200;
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
      denominationError = ''; // notes are optional
      return;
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
  
  $: if (amountInput) { // React to changes in main amount input
      const mainAmountNum = parseFloat(amountInput.replace(/,/g, '')) || 0;
      // Only auto-calculate if not currently focused on a denom field to avoid loops
      // This simple check might not be enough, might need a more robust flag
      if (typeof document !== 'undefined' && document.activeElement && !['denom500', 'denom200', 'denom100'].includes(document.activeElement.id)) {
        autoCalculateDenominations(mainAmountNum);
      } else if (typeof document === 'undefined' || !document.activeElement) { // For initial load or non-interactive changes
        autoCalculateDenominations(mainAmountNum);
      }
  } else { // If amountInput is cleared
    autoCalculateDenominations(0);
  }

  /**
   * Handles changes to denomination input fields.
   * @param {500 | 200 | 100} denomType The denomination type that changed.
   */
  function handleDenomChange(denomType) {
    const mainAmountNum = parseFloat(amountInput.replace(/,/g, '')) || 0;
    if (denomType === 500) {
      autoCalculateDenominations(mainAmountNum, 500, parseInt(String(denom500Qty)) || 0);
    } else if (denomType === 200) {
      autoCalculateDenominations(mainAmountNum, 200, parseInt(String(denom200Qty)) || 0);
    } else if (denomType === 100) {
      // For 100, we just validate as it's the last in chain
      validateDenominations();
    }
  }

  /**
   * Resets a specific denomination field and triggers recalculation.
   * @param {500 | 200 | 100} denomToReset The denomination value to reset.
   */
  function resetSpecificDenomination(denomToReset) {
    const mainAmountNum = parseFloat(amountInput.replace(/,/g, '')) || 0;

    if (denomToReset === 500) {
      denom500Qty = '';
      autoCalculateDenominations(mainAmountNum, 500, 0); 
    } else if (denomToReset === 200) {
      denom200Qty = '';
      autoCalculateDenominations(mainAmountNum, 200, 0);
    } else if (denomToReset === 100) {
      denom100Qty = '';
      validateDenominations(); // Just validate, no further downward recalculation
    }
  }

  function handleAdd() {
    handleSubmit('add');
  }

  function handleSubtract() {
    handleSubmit('subtract');
  }

  /**
   * Handles the submission of the transaction.
   * @param {'add' | 'subtract'} type - The type of transaction.
   */
  function handleSubmit(type) {
    formError = ''; // Reset error
    validateDenominations(); // Final validation check

    if (denominationError) {
      formError = denominationError; // Show denomination error prominently
      return;
    }

    const parsedAmount = parseFloat(amountInput.replace(/,/g, ''));

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      formError = 'Please enter a valid positive amount for the main Amount field.';
      return;
    }
    
    // Ensure denomination fields are numbers or undefined
    const d500 = denom500Qty !== '' ? parseInt(String(denom500Qty)) : undefined;
    const d200 = denom200Qty !== '' ? parseInt(String(denom200Qty)) : undefined;
    const d100 = denom100Qty !== '' ? parseInt(String(denom100Qty)) : undefined;

    transactions.addTransaction({
      amount: Math.floor(parsedAmount), // Ensure whole number
      type,
      date,
      description,
      categoryId: selectedCategoryId,
      denom500: d500,
      denom200: d200,
      denom100: d100,
    });

    // Reset form
    amountInput = '';
    description = '';
    selectedCategoryId = null;
    suggestedCategoryId = null;
    denom500Qty = '';
    denom200Qty = '';
    denom100Qty = '';
    formError = '';
    denominationError = '';
    // date = new Date().toISOString().split('T')[0]; // Optionally reset date
  }

  // Basic input formatting for Indian commas (simplified)
  // A more robust solution might involve a dedicated input masking library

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
  /**
   * Formats the amount input with Indian comma style as the user types.
   * @param {Event & { currentTarget: HTMLInputElement }} event - The input event.
   */
  function formatInputAmount(event) {
    const inputElement = event.currentTarget;
    let originalValue = inputElement.value;
    let cursorPos = inputElement.selectionStart || 0;
    
    const commasBeforeCursorOriginal = (originalValue.substring(0, cursorPos).match(/,/g) || []).length;
    let numericValue = originalValue.replace(/[^0-9]/g, '');

    if (numericValue === '') {
      amountInput = '';
      // When main amount is cleared, also clear denominations and trigger their validation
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

    // Only auto-calculate denominations if the formatted value actually changed
    // and the focus is not on a denomination field itself.
    if (formattedValue !== previousAmountInput) {
        const mainAmountNum = parseFloat(numericValue) || 0;
        if (typeof document !== 'undefined' && document.activeElement && !['denom500', 'denom200', 'denom100'].includes(document.activeElement.id)) {
            autoCalculateDenominations(mainAmountNum);
        } else if (typeof document === 'undefined' || !document.activeElement) {
            autoCalculateDenominations(mainAmountNum);
        }
    }


    Promise.resolve().then(() => {
      if (inputElement.value === formattedValue) {
        const commasInNewValueBeforeOldCursor = (formattedValue.substring(0, cursorPos).match(/,/g) || []).length;
        const newCursorPos = cursorPos + (commasInNewValueBeforeOldCursor - commasBeforeCursorOriginal);
        const finalCursorPos = Math.max(0, Math.min(newCursorPos, formattedValue.length));
        try {
            inputElement.setSelectionRange(finalCursorPos, finalCursorPos);
        } catch (e) {
            console.warn("Could not set cursor position:", e);
        }
      }
    });
  }
</script>

<form class="transaction-form slip" on:submit|preventDefault>
  <div class="field-row">
    <div class="field">
      <label class="lbl" for="amount">Amount (₹) <span class="required" aria-hidden="true">*</span></label>
      <input
        type="text"
        inputmode="numeric"
        id="amount"
        class="amount-input"
        class:invalid={!!formError && !denominationError}
        bind:value={amountInput}
        on:input={formatInputAmount}
        placeholder="0"
        required
      />
    </div>
    <div class="field">
      <label class="lbl" for="date">Date <span class="required" aria-hidden="true">*</span></label>
      <input type="date" id="date" bind:value={date} />
    </div>
  </div>

  <div class="field">
    <label class="lbl" for="description">Description</label>
    <input type="text" id="description" bind:value={description} on:input={handleDescriptionInput} placeholder="e.g. Counter sales" />
  </div>

  <CategoryChips bind:selectedCategoryId bind:suggestedCategoryId />

  <NoteCounters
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

  <div class="btn-row">
    <button type="button" class="btn btn-jama" on:click={handleAdd} disabled={!!denominationError}>+ Jama<small>Credit</small></button>
    <button type="button" class="btn btn-naam" on:click={handleSubtract} disabled={!!denominationError}>− Naam<small>Debit</small></button>
  </div>
</form>

<style>
  .transaction-form {
    margin: 4px 0 8px;
  }
</style>
