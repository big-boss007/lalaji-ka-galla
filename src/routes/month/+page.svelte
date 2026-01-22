<script>
  import { transactions } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';
  import { groupTransactionsByMonth, paginateMonths } from '$lib/utils/monthGrouping.js';

  const MONTHS_PER_PAGE = 3;
  let currentPage = 1;

  // Group transactions by month
  $: monthlyData = groupTransactionsByMonth($transactions);

  // Calculate total pages directly from monthly data
  $: totalPages = Math.ceil(monthlyData.length / MONTHS_PER_PAGE);

  // Paginate the monthly data
  $: paginatedData = paginateMonths(monthlyData, currentPage, MONTHS_PER_PAGE);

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
</script>

<svelte:head>
  <title>Month - Lalaji Ka Galla</title>
</svelte:head>

<div class="screen-title-container">
  <h1>Month</h1>
</div>

<div class="month-page-container card">
  {#if monthlyData.length === 0}
    <p class="no-transactions">No transactions recorded yet.</p>
  {:else}
    {#each paginatedData.months as month (month.monthKey)}
      <div class="month-section">
        <!-- Month Header -->
        <div class="month-header">
          <h2>{month.monthLabel}</h2>
          <div class="month-stats">
            <span class="net-change" class:positive={month.netChange > 0} class:negative={month.netChange < 0}>
              Net: {month.netChange >= 0 ? '+' : ''}₹{formatInr(Math.abs(month.netChange))}
            </span>
            <span class="bullet">•</span>
            <span class="transaction-count">{month.transactionCount} transaction{month.transactionCount !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <!-- Credits Section -->
        {#if month.credits}
          <div class="type-section credits-section">
            <h3 class="type-header">
              Credits: ₹{formatInr(month.credits.total)}
              <span class="count">({month.credits.count} transaction{month.credits.count !== 1 ? 's' : ''})</span>
            </h3>
            <ul class="description-list">
              {#each month.credits.descriptions as desc (desc.name)}
                <li class="description-item">
                  <span class="description-name" class:orphan={desc.isOrphan}>{desc.name}:</span>
                  <span class="description-amount">₹{formatInr(desc.amount)}</span>
                  <span class="description-count">({desc.count} transaction{desc.count !== 1 ? 's' : ''})</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}

        <!-- Debits Section -->
        {#if month.debits}
          <div class="type-section debits-section">
            <h3 class="type-header">
              Debits: ₹{formatInr(month.debits.total)}
              <span class="count">({month.debits.count} transaction{month.debits.count !== 1 ? 's' : ''})</span>
            </h3>
            <ul class="description-list">
              {#each month.debits.descriptions as desc (desc.name)}
                <li class="description-item">
                  <span class="description-name" class:orphan={desc.isOrphan}>{desc.name}:</span>
                  <span class="description-amount">₹{formatInr(desc.amount)}</span>
                  <span class="description-count">({desc.count} transaction{desc.count !== 1 ? 's' : ''})</span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>
    {/each}

    <!-- Pagination Controls -->
    {#if totalPages > 1}
      <div class="pagination-controls">
        <button class="btn-pagination" on:click={prevPage} disabled={currentPage === 1}>Previous</button>
        <span>Page {currentPage} of {totalPages}</span>
        <button class="btn-pagination" on:click={nextPage} disabled={currentPage === totalPages}>Next</button>
      </div>
    {/if}
  {/if}
</div>

<style>
  .screen-title-container {
    text-align: center;
    margin-bottom: 20px;
    margin-top: 20px;
  }

  .screen-title-container h1 {
    font-size: 2rem;
    color: #1c1c1e;
    margin: 0;
    font-weight: 700;
  }

  .month-page-container {
    padding: 20px;
    max-width: 900px;
    margin: 0 auto 20px auto;
  }

  .no-transactions {
    text-align: center;
    color: #8e8e93;
    padding: 30px 0;
    font-style: italic;
  }

  /* Month Section */
  .month-section {
    margin-bottom: 40px;
    padding-bottom: 30px;
    border-bottom: 2px solid #e0e0e0;
  }

  .month-section:last-of-type {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }

  /* Month Header */
  .month-header {
    margin-bottom: 20px;
  }

  .month-header h2 {
    font-size: 1.5rem;
    color: #1c1c1e;
    margin: 0 0 8px 0;
    font-weight: 700;
  }

  .month-stats {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.95rem;
    color: #3c3c43;
  }

  .net-change {
    font-weight: 600;
  }

  .net-change.positive {
    color: #34c759; /* iOS green */
  }

  .net-change.negative {
    color: #ff3b30; /* iOS red */
  }

  .bullet {
    color: #8e8e93;
  }

  .transaction-count {
    color: #8e8e93;
  }

  /* Type Section (Credits/Debits) */
  .type-section {
    margin-bottom: 20px;
  }

  .type-section:last-child {
    margin-bottom: 0;
  }

  .type-header {
    font-size: 1.1rem;
    color: #1c1c1e;
    margin: 0 0 12px 0;
    font-weight: 600;
    padding-left: 10px;
    border-left: 3px solid #007aff;
  }

  .type-header .count {
    font-weight: 400;
    color: #8e8e93;
    font-size: 0.95rem;
  }

  /* Description List */
  .description-list {
    list-style: none;
    padding: 0;
    margin: 0;
    padding-left: 20px;
  }

  .description-item {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 8px 0;
    font-size: 1rem;
    color: #3c3c43;
    border-bottom: 1px solid #f0f0f0;
  }

  .description-item:last-child {
    border-bottom: none;
  }

  .description-name {
    font-weight: 500;
    color: #1c1c1e;
  }

  .description-name.orphan {
    font-style: italic;
    color: #8e8e93;
  }

  .description-amount {
    font-weight: 600;
    color: #1c1c1e;
  }

  .description-count {
    color: #8e8e93;
    font-size: 0.9rem;
    margin-left: auto;
  }

  /* Pagination Controls */
  .pagination-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 30px;
    padding-top: 20px;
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

  /* Mobile Responsive Adjustments */
  @media (max-width: 600px) {
    .month-header h2 {
      font-size: 1.3rem;
    }

    .type-header {
      font-size: 1rem;
    }

    .description-list {
      padding-left: 15px;
    }

    .description-item {
      font-size: 0.95rem;
    }
  }
</style>
