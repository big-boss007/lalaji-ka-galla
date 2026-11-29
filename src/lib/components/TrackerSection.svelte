<script>
  import { transactions } from '$lib/stores/transactions.js';
  import { withRunningBalance } from '$lib/utils/runningBalance.js';
  import TransactionItem from './TransactionItem.svelte';
  import EmptyLedger from './EmptyLedger.svelte';

  const ITEMS_PER_PAGE = 6;
  let currentPage = 1;

  $: entries = withRunningBalance($transactions);
  $: totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  $: if (currentPage > totalPages) currentPage = Math.max(1, totalPages);
  $: pageEntries = entries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
</script>

{#if entries.length === 0}
  <EmptyLedger title="Nayi bahi, pehla panna">
    A new ledger. Write your first entry above. Enter your opening cash as a Jama.
  </EmptyLedger>
{:else}
  <h2 class="sec">Recent entries <small>Balance</small></h2>
  <ul class="entries">
    {#each pageEntries as tx (tx.id)}
      <TransactionItem transaction={tx} runningBalance={tx.runningBalanceAfter} />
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

<style>
  .entries {
    list-style: none;
    margin: 0;
    padding: 0;
  }
</style>
