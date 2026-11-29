<script>
  import { transactions } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';
  import { groupTransactionsByMonth, paginateMonths } from '$lib/utils/monthGrouping.js';
  import { groupTransactionsByCategory } from '$lib/utils/categoryGrouping.js';
  import EmptyLedger from '$lib/components/EmptyLedger.svelte';

  const MONTHS_PER_PAGE = 3;
  let currentPage = 1;
  let activeTab = 'description'; // 'description' or 'category'
  let errorMessage = '';

  // Group transactions by month
  $: monthlyData = groupTransactionsByMonth($transactions);

  // Group transactions by category for each month - with error handling
  $: monthlyDataByCategory = (() => {
    try {
      if (monthlyData && monthlyData.length > 0) {
        return monthlyData.map(month => {
          try {
            return {
              ...month,
              categoryGroups: groupTransactionsByCategory(month.transactions || [])
            };
          } catch (e) {
            console.error('Error grouping by category for month:', month, e);
            return { ...month, categoryGroups: [] };
          }
        });
      }
      return [];
    } catch (e) {
      console.error('Error in monthlyDataByCategory:', e);
      errorMessage = 'Error loading category view';
      return [];
    }
  })();

  // Calculate total pages directly from monthly data
  $: totalPages = monthlyData ? Math.ceil(monthlyData.length / MONTHS_PER_PAGE) : 0;

  // Paginate the monthly data - with error handling
  $: paginatedData = (() => {
    try {
      const dataToPaginate = activeTab === 'description' ? (monthlyData || []) : (monthlyDataByCategory || []);
      const result = paginateMonths(dataToPaginate, currentPage, MONTHS_PER_PAGE);
      return result;
    } catch (e) {
      console.error('Error paginating data:', e);
      errorMessage = 'Error loading data';
      return { months: [], currentPage: 1, totalPages: 0 };
    }
  })();

  // Reset to page 1 if transactions change significantly
  $: if ($transactions && currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
  } else if ($transactions && totalPages === 0) {
    currentPage = 1;
  }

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

  /** @param {number} n */
  const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}₹${formatInr(Math.abs(n))}`;
  /** @param {number} n */
  const entries = (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`;

  function setTab(tab) {
    activeTab = tab;
    currentPage = 1; // Reset to page 1 when switching tabs
    errorMessage = '';
  }
</script>

<svelte:head>
  <title>Mahina - Lalaji Ka Galla</title>
</svelte:head>

{#if errorMessage}
  <p class="errbox" role="alert">{errorMessage}. <button type="button" class="btn-text" on:click={() => setTab(activeTab)}>Retry</button></p>
{:else if monthlyData.length === 0}
  <EmptyLedger title="Abhi koi mahina nahi">
    Monthly totals appear here once you have written some entries.
  </EmptyLedger>
{:else}
  <div class="segmented" role="group" aria-label="Group by">
    <button type="button" aria-pressed={activeTab === 'description'} on:click={() => setTab('description')}>By description</button>
    <button type="button" aria-pressed={activeTab === 'category'} on:click={() => setTab('category')}>By category</button>
  </div>

  {#each paginatedData.months as month (month.monthKey)}
    <section class="month">
      <h2 class="sec">
        {month.monthLabel}
        <small class:jama={month.netChange > 0}>{signed(month.netChange)} · {entries(month.transactionCount)}</small>
      </h2>

      {#if activeTab === 'description'}
        {#each [['Jama', month.credits, true], ['Naam', month.debits, false]] as [name, group, isCredit]}
          {#if group}
            <div class="row-line group" class:jama={isCredit}><span>{name} · {group.count}</span><span class="fig">{formatInr(group.total)}</span></div>
            {#each group.descriptions as desc (desc.name)}
              <div class="row-line item">
                <span class:orphan={desc.isOrphan}>{desc.isOrphan ? 'No description' : desc.name}{#if desc.count > 1}<small>&nbsp;×{desc.count}</small>{/if}</span>
                <span class="fig">{formatInr(desc.amount)}</span>
              </div>
            {/each}
          {/if}
        {/each}
      {:else}
        {#each [['Jama', month.categoryGroups?.credits, true], ['Naam', month.categoryGroups?.debits, false]] as [name, group, isCredit]}
          {#if group}
            <div class="row-line group" class:jama={isCredit}><span>{name} by category · {group.count}</span><span class="fig">{formatInr(group.total)}</span></div>
            {#each group.categories as cat (cat.category.id)}
              <div class="cat">
                <div class="row-line item">
                  <span><i class="stamp" aria-hidden="true">{cat.category.name[0]}</i>{cat.category.name}{#if cat.transactionCount > 1}<small>&nbsp;×{cat.transactionCount}</small>{/if}</span>
                  <span class="fig">{formatInr(cat.total)}</span>
                </div>
                <div class="bar" class:credit={isCredit}><i style="width: {group.total ? (cat.total / group.total) * 100 : 0}%"></i></div>
              </div>
            {/each}
          {/if}
        {/each}
      {/if}
    </section>
  {/each}

  {#if totalPages > 1}
    <div class="pager">
      <button type="button" on:click={prevPage} disabled={currentPage === 1}>‹ Pichhla</button>
      <b>{currentPage} of {totalPages}</b>
      <button type="button" on:click={nextPage} disabled={currentPage === totalPages}>Agla ›</button>
    </div>
  {/if}
{/if}

<style>
  .month {
    margin-bottom: 18px;
  }

  .group {
    font-weight: 600;
  }

  .item {
    font-size: 15px;
    padding-left: 10px;
  }

  .item .fig {
    font-size: 16px;
  }

  .item small {
    color: var(--ink-2);
    font-size: 13px;
  }

  .orphan {
    color: var(--ink-2);
    font-style: italic;
  }

  .cat .item {
    border-bottom: 0;
  }

  .stamp {
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 24px;
    margin-right: 8px;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    font-family: var(--font-display);
    font-style: normal;
    font-size: 13px;
    vertical-align: middle;
  }

  .bar {
    height: 5px;
    margin: 0 0 6px 10px;
    background: var(--rule);
    border-radius: 3px;
    overflow: hidden;
  }

  .bar i {
    display: block;
    height: 100%;
    background: var(--ink);
  }

  .bar.credit i {
    background: var(--jama);
  }
</style>
