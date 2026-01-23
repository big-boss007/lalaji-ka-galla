<script>
  import { transactions } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';
  import { groupTransactionsByMonth, paginateMonths } from '$lib/utils/monthGrouping.js';
  import { groupTransactionsByCategory } from '$lib/utils/categoryGrouping.js';
  import { getCategoryById } from '$lib/constants/categories.js';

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

  function setTab(tab) {
    activeTab = tab;
    currentPage = 1; // Reset to page 1 when switching tabs
    errorMessage = '';
  }
</script>

<svelte:head>
  <title>Month - Lalaji Ka Galla</title>
</svelte:head>

<div class="screen-title-container">
  <h1>Month</h1>
</div>

<div class="month-page-container card">
  {#if errorMessage}
    <p class="error-message">{errorMessage}</p>
  {:else if monthlyData.length === 0}
    <p class="no-transactions">No txns recorded yet.</p>
  {:else}
    <!-- Tabs -->
    <div class="tabs-container">
      <button
        class="tab-button"
        class:active={activeTab === 'description'}
        on:click={() => setTab('description')}
      >
        By Description
      </button>
      <button
        class="tab-button"
        class:active={activeTab === 'category'}
        on:click={() => setTab('category')}
      >
        By Category
      </button>
    </div>

    {#if activeTab === 'description'}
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
              <span class="transaction-count">{month.transactionCount} txn{month.transactionCount !== 1 ? 's' : ''}</span>
            </div>
          </div>

          <!-- By Description View -->
          <!-- Credits Section -->
          {#if month.credits}
            <div class="type-section credits-section">
              <h3 class="type-header">
                Credits: ₹{formatInr(month.credits.total)}
                <span class="count">({month.credits.count} txn{month.credits.count !== 1 ? 's' : ''})</span>
              </h3>
              <ul class="description-list">
                {#each month.credits.descriptions as desc (desc.name)}
                  <li class="description-item">
                    <span class="description-name" class:orphan={desc.isOrphan}>{desc.name}:</span>
                    <span class="description-amount">₹{formatInr(desc.amount)}</span>
                    <span class="description-count">({desc.count} txn{desc.count !== 1 ? 's' : ''})</span>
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
                <span class="count">({month.debits.count} txn{month.debits.count !== 1 ? 's' : ''})</span>
              </h3>
              <ul class="description-list">
                {#each month.debits.descriptions as desc (desc.name)}
                  <li class="description-item">
                    <span class="description-name" class:orphan={desc.isOrphan}>{desc.name}:</span>
                    <span class="description-amount">₹{formatInr(desc.amount)}</span>
                    <span class="description-count">({desc.count} txn{desc.count !== 1 ? 's' : ''})</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>
      {/each}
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
              <span class="transaction-count">{month.transactionCount} txn{month.transactionCount !== 1 ? 's' : ''}</span>
            </div>
          </div>

          <!-- By Category View -->
          <!-- Credits Section -->
          {#if month.categoryGroups?.credits}
            <div class="type-section credits-section">
              <h3 class="type-header">
                Credits: ₹{formatInr(month.categoryGroups.credits.total)}
                <span class="count">({month.categoryGroups.credits.count} txn{month.categoryGroups.credits.count !== 1 ? 's' : ''})</span>
              </h3>
              <ul class="description-list">
                {#each month.categoryGroups.credits.categories as category}
                  <li class="description-item">
                    <span class="description-name">{category.category.name}:</span>
                    <span class="description-amount">₹{formatInr(category.total)}</span>
                    <span class="description-count">({category.transactionCount} txn{category.transactionCount !== 1 ? 's' : ''})</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}

          <!-- Debits Section -->
          {#if month.categoryGroups?.debits}
            <div class="type-section debits-section">
              <h3 class="type-header">
                Debits: ₹{formatInr(month.categoryGroups.debits.total)}
                <span class="count">({month.categoryGroups.debits.count} txn{month.categoryGroups.debits.count !== 1 ? 's' : ''})</span>
              </h3>
              <ul class="description-list">
                {#each month.categoryGroups.debits.categories as category}
                  <li class="description-item">
                    <span class="description-name">{category.category.name}:</span>
                    <span class="description-amount">₹{formatInr(category.total)}</span>
                    <span class="description-count">({category.transactionCount} txn{category.transactionCount !== 1 ? 's' : ''})</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>
      {/each}
    {/if}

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

  /* Tabs */
  .tabs-container {
    display: flex;
    gap: 0;
    margin-bottom: 24px;
    border-bottom: 2px solid #e0e0e0;
  }

  .tab-button {
    flex: 1;
    padding: 12px 16px;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    font-size: 1rem;
    font-weight: 500;
    color: #8e8e93;
    cursor: pointer;
    transition: all 0.2s ease;
    margin-bottom: -2px;
  }

  .tab-button:hover {
    color: #1c1c1e;
    background-color: #f5f5f7;
  }

  .tab-button.active {
    color: #007aff;
    border-bottom-color: #007aff;
    font-weight: 600;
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
    color: #34c759;
  }

  .net-change.negative {
    color: #ff3b30;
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

  /* Category Section */
  .category-section {
    margin-bottom: 20px;
  }

  .category-section:last-child {
    margin-bottom: 0;
  }

  .category-header {
    font-size: 1.1rem;
    color: #1c1c1e;
    margin: 0 0 12px 0;
    font-weight: 600;
    padding: 10px 12px;
    background: #f5f5f7;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .category-icon {
    font-size: 1.2rem;
  }

  .category-name {
    flex: 1;
  }

  .category-total {
    font-weight: 600;
    color: #1c1c1e;
  }

  .category-count {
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

    .type-header,
    .category-header {
      font-size: 1rem;
    }

    .description-list {
      padding-left: 15px;
    }

    .description-item {
      font-size: 0.95rem;
    }

    .tabs-container {
      flex-direction: column;
    }

    .tab-button {
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 0;
    }

    .tab-button.active {
      border-bottom: 2px solid #007aff;
      background-color: #f0f8ff;
    }
  }
</style>