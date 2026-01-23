import { DEFAULT_CATEGORIES, getCategoryById } from '$lib/constants/categories.js';

/**
 * Groups transactions by category within credit/debit groups
 * Matches the description grouping structure
 *
 * @param {Array<{categoryId?: string, type?: 'add' | 'subtract', amount: number, description?: string}>} transactions - Array of transaction objects
 * @returns {Array<{category: Object, transactions: Array, total: number, transactionCount: number}>} Array of category groups
 */
export function groupTransactionsByCategory(transactions) {
  if (!transactions || !Array.isArray(transactions)) {
    return [];
  }

  // First, separate into credits and debits
  const credits = transactions.filter(tx => tx.type === 'add');
  const debits = transactions.filter(tx => tx.type === 'subtract');

  // Group credits by category
  const creditGroups = groupByCategory(credits);
  // Group debits by category
  const debitGroups = groupByCategory(debits);

  return {
    credits: creditGroups.length > 0 ? {
      total: creditGroups.reduce((sum, g) => sum + g.total, 0),
      count: creditGroups.reduce((count, g) => count + g.transactionCount, 0),
      categories: creditGroups
    } : null,
    debits: debitGroups.length > 0 ? {
      total: debitGroups.reduce((sum, g) => sum + g.total, 0),
      count: debitGroups.reduce((count, g) => count + g.transactionCount, 0),
      categories: debitGroups
    } : null
  };
}

/**
 * Groups transactions by category
 *
 * @param {Array} transactions
 * @returns {Array<{category: Object, transactions: Array, total: number, transactionCount: number}>}
 */
function groupByCategory(transactions) {
  if (!transactions || transactions.length === 0) {
    return [];
  }

  const categoryMap = {};

  for (const tx of transactions) {
    // Skip if transaction is invalid
    if (!tx || typeof tx !== 'object') continue;

    // Use category ID or default to Misc
    const categoryId = tx.categoryId || 'cat_misc';
    const category = getCategoryById(categoryId);

    if (!category) continue; // Skip if category not found

    if (!categoryMap[categoryId]) {
      categoryMap[categoryId] = {
        category,
        transactions: [],
        total: 0
      };
    }

    // Add transaction to category
    categoryMap[categoryId].transactions.push(tx);

    // Update total
    categoryMap[categoryId].total += tx.amount;
  }

  // Convert to array and sort by total amount (highest first)
  const sortedCategories = Object.values(categoryMap)
    .sort((a, b) => b.total - a.total);

  // Add transaction count and sort within each category
  return sortedCategories.map(catGroup => ({
    ...catGroup,
    transactionCount: catGroup.transactions.length,
    // Sort transactions within category by amount (highest first)
    transactions: catGroup.transactions.sort((a, b) => b.amount - a.amount)
  }));
}

/**
 * Groups transactions by category within a month
 * For use in Month screen with month-based data
 *
 * @param {Array<{transactions: Array}>} monthlyData - Array of month objects with transactions
 * @returns {Array<{categoryGroups: Array}>} Array of months with category-grouped data
 */
export function groupMonthlyDataByCategory(monthlyData) {
  if (!monthlyData || !Array.isArray(monthlyData)) {
    return [];
  }

  return monthlyData.map(month => {
    if (!month || !month.transactions) {
      return { ...month, categoryGroups: null };
    }

    return {
      ...month,
      categoryGroups: groupTransactionsByCategory(month.transactions)
    };
  });
}