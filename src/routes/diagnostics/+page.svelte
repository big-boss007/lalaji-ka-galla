<script>
  import { transactions } from '$lib/stores/transactions.js';
  import { DEFAULT_CATEGORIES, getMiscCategory } from '$lib/constants/categories.js';
  import { suggestCategory } from '$lib/utils/categorySuggestions.js';

  let feedbackMessage = '';
  let messageIsError = false;

  /**
   * Displays a feedback message to the user.
   * @param {string} message - The message to display.
   * @param {boolean} [isError=false] - Whether the message is an error.
   */
  function showFeedback(message, isError = false) {
    feedbackMessage = message;
    messageIsError = isError;
    setTimeout(() => {
      feedbackMessage = '';
      messageIsError = false;
    }, 3000);
  }

  function createTestData() {
    const descriptions = ["Groceries", "Salary", "Rent", "Utilities", "Online Purchase", "Dinner Out", "Transport", "Miscellaneous Income", "Stationery", "Snacks", "Freelance Payment", "Stock Investment", "Mutual Fund SIP", "Tea & Coffee", "Mobile Recharge", "Internet Bill", "Books", "Gifts", "Medical Expense", "Travel Ticket"];

    // Keywords that indicate income (credit) transactions
    const incomeKeywords = ['salary', 'income', 'freelance', 'payment received', 'dividend', 'bonus', 'refund', 'interest', 'commission', 'cashback'];

    for (let i = 0; i < 20; i++) {
      const description = `${descriptions[Math.floor(Math.random() * descriptions.length)]} #${i + 1}`;

      // Determine type based on description keywords
      const lowerDesc = description.toLowerCase();
      const isIncome = incomeKeywords.some(keyword => lowerDesc.includes(keyword));
      const type = isIncome ? 'add' : 'subtract';

      // Generate a base for amount, then multiply by 100
      const rawAmountMultiplier = Math.floor(Math.random() * (type === 'add' ? 500 : 100)) + 1; // For amounts from 100 up to 50000 or 10000
      const amount = rawAmountMultiplier * 100;

      const dateOffset = Math.floor(Math.random() * 60); // Transactions in the last 60 days
      const date = new Date(Date.now() - dateOffset * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Use ML logic to suggest category based on description, fall back to Misc
      const suggestedCategoryId = suggestCategory(description);
      const categoryId = suggestedCategoryId || getMiscCategory().id;

      let d500, d200, d100;
      d500 = d200 = d100 = undefined;

      // ~70% chance to add denominations for any transaction if amount > 0
      if (amount > 0 && Math.random() > 0.3) {
          let tempAmount = amount;

          const calculatedD500 = Math.floor(tempAmount / 500);
          if (calculatedD500 > 0) d500 = calculatedD500;
          tempAmount %= 500;

          const calculatedD200 = Math.floor(tempAmount / 200);
          if (calculatedD200 > 0) d200 = calculatedD200;
          tempAmount %= 200;

          const calculatedD100 = Math.floor(tempAmount / 100);
          if (calculatedD100 > 0) d100 = calculatedD100;
          // tempAmount will be 0 here because original amount was a multiple of 100
      }

      transactions.addTransaction({
        date: date,
        description: description,
        amount: amount,
        type: /** @type {'add' | 'subtract'} */ (type),
        denom500: d500, // Will be undefined if not calculated or zero
        denom200: d200,
        denom100: d100,
        categoryId: categoryId,
      });
    }
    showFeedback('20 test entries created successfully!');
  }

  let eraseConfirm = '';
  $: entryCount = $transactions.length;
  $: canErase = eraseConfirm.trim().toUpperCase() === 'ERASE' && entryCount > 0;

  function flushAllData() {
    if (!canErase) return;
    const erased = entryCount;
    transactions.deleteAllTransactions();
    eraseConfirm = '';
    showFeedback(`${erased} ${erased === 1 ? 'entry' : 'entries'} erased.`);
  }
</script>

<svelte:head>
  <title>Diagnostics - Lalaji Ka Galla</title>
</svelte:head>

<p class="gloss intro">Tools for testing the app.</p>

{#if feedbackMessage}
  <p class={messageIsError ? 'errbox' : 'okline'} role="status">{feedbackMessage}</p>
{/if}

<section class="slip">
  <h2>Test entries</h2>
  <p class="gloss">Adds 20 sample entries with notes, dated over the last 60 days.</p>
  <button type="button" class="btn btn-outline btn-block" on:click={createTestData}>Create 20 test entries</button>
</section>

<form class="slip danger" on:submit|preventDefault={flushAllData}>
  <h2 class="kami">Erase everything</h2>
  {#if entryCount > 0}
    <p class="gloss">Deletes all {entryCount} {entryCount === 1 ? 'entry' : 'entries'} from this phone. This can't be undone, so export them from Khata first.</p>
    <div class="field">
      <label class="lbl" for="erase-confirm">Type ERASE to confirm</label>
      <input type="text" id="erase-confirm" bind:value={eraseConfirm} autocomplete="off" autocapitalize="characters" spellcheck="false" />
    </div>
    <button type="submit" class="btn btn-danger btn-block" disabled={!canErase}>Erase {entryCount} {entryCount === 1 ? 'entry' : 'entries'}</button>
  {:else}
    <p class="gloss">There are no entries on this phone.</p>
  {/if}
</form>

<style>
  .intro {
    margin: 4px 0 12px;
  }

  .slip {
    margin-bottom: 16px;
  }

  .slip h2 {
    font-size: 20px;
    margin-bottom: 4px;
  }

  .slip .gloss {
    margin-bottom: 12px;
  }

  .danger {
    border-color: var(--kami);
  }
</style>
