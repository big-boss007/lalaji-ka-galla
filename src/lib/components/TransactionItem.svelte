<script>
  import { createEventDispatcher } from 'svelte';
  import { formatInr } from '$lib/utils/formatInr.js';
  import { formatDisplayDate } from '$lib/utils/formatDate.js';
  import { getCategoryById } from '$lib/constants/categories.js';

  /**
   * @typedef {import('$lib/stores/transactions.js').Transaction} Transaction
   */

  /** @type {Transaction} */
  export let transaction;

  /** Balance after this entry; omit to hide it (e.g. a struck-out entry). @type {number | null} */
  export let runningBalance = null;

  /** Show Edit / Kaatein (delete) actions. */
  export let editable = false;

  /** Struck out, waiting for undo. */
  export let struck = false;

  const dispatch = createEventDispatcher();
  const thisYear = String(new Date().getFullYear());

  $: isCredit = transaction.type === 'add';
  $: displayDate = (() => {
    const full = formatDisplayDate(transaction.date);
    return full.endsWith(thisYear) ? full.slice(0, -5) : full;
  })();
  $: category = getCategoryById(transaction.categoryId);
  $: notes = [
    [transaction.denom500, 500],
    [transaction.denom200, 200],
    [transaction.denom100, 100]
  ]
    .filter(([qty]) => qty)
    .map(([qty, denom]) => `${qty}×${denom}`)
    .join(' ');
  $: meta = [displayDate, category?.name, notes].filter(Boolean).join(' · ');
  $: balanceSign = runningBalance !== null && runningBalance < 0 ? '−' : '';
</script>

<li class="entry" class:struck>
  <span class="desc">{transaction.description || (isCredit ? 'Jama' : 'Naam')}</span>
  <span class="amt fig" class:jama={isCredit}>{isCredit ? '+' : '−'}{formatInr(transaction.amount)}</span>
  <span class="meta">{meta}</span>
  <span class="bal">{#if runningBalance !== null}{balanceSign}{formatInr(Math.abs(runningBalance))}{/if}</span>
  {#if editable && !struck}
    <div class="acts">
      <button type="button" on:click={() => dispatch('edit', transaction)} aria-label="Edit {transaction.description || 'entry'}">Edit</button>
      <button type="button" class="kaat" on:click={() => dispatch('delete', transaction)} aria-label="Strike out {transaction.description || 'entry'}">Kaatein</button>
    </div>
  {/if}
</li>

<style>
  .entry {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--rule);
    background: var(--paper);
    line-height: 1.3;
  }

  .desc {
    font-size: 16px;
    overflow-wrap: anywhere;
  }

  .amt {
    font-size: 18px;
    text-align: right;
  }

  .meta,
  .bal {
    font-size: 13px;
    color: var(--ink-2);
  }

  .bal {
    text-align: right;
    white-space: nowrap;
  }

  .acts {
    grid-column: 1 / -1;
    display: flex;
    gap: 20px;
    margin-top: 2px;
  }

  .acts button {
    background: none;
    border: 0;
    padding: 6px 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
  }

  .acts .kaat {
    color: var(--kami);
  }

  .struck .desc,
  .struck .amt {
    color: var(--placeholder);
    text-decoration: line-through;
    text-decoration-color: var(--kami);
    text-decoration-thickness: 2px;
  }
</style>
