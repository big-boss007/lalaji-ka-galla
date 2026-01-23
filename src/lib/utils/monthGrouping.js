/**
 * Utility functions for grouping transactions by month, type, and description
 * Used by the Month screen to create aggregated views
 */

/**
 * Groups transactions by month, then by credit/debit, then by description
 * @param {Array} transactions - Array of transaction objects
 * @returns {Array} Array of month objects sorted reverse chronologically
 */
export function groupTransactionsByMonth(transactions) {
	if (!transactions || transactions.length === 0) {
		return [];
	}

	// Group by month key
	const monthMap = {};

	transactions.forEach((transaction) => {
		const date = new Date(transaction.date);
		const monthKey = getMonthKey(date);
		const monthLabel = getMonthLabel(date);

		if (!monthMap[monthKey]) {
			monthMap[monthKey] = {
				monthKey,
				monthLabel,
				date, // Keep for sorting
				transactions: []
			};
		}

		monthMap[monthKey].transactions.push(transaction);
	});

	// Convert to array and sort by date (reverse chronological)
	const monthsArray = Object.values(monthMap).sort((a, b) => b.date - a.date);

	// Process each month to create aggregated data
	return monthsArray.map((month) => {
		const credits = getTransactionsByType(month.transactions, 'add');
		const debits = getTransactionsByType(month.transactions, 'subtract');

		const creditTotal = sumTransactions(credits);
		const debitTotal = sumTransactions(debits);
		const netChange = creditTotal - debitTotal;

		return {
			monthKey: month.monthKey,
			monthLabel: month.monthLabel,
			netChange,
			transactionCount: month.transactions.length,
			transactions: month.transactions, // Preserve raw transactions for category grouping
			credits: credits.length > 0 ? groupByDescription(credits) : null,
			debits: debits.length > 0 ? groupByDescription(debits) : null
		};
	});
}

/**
 * Gets month key for grouping (e.g., "2026-01")
 * @param {Date} date
 * @returns {string}
 */
function getMonthKey(date) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	return `${year}-${month}`;
}

/**
 * Gets formatted month label (e.g., "January 2026")
 * @param {Date} date
 * @returns {string}
 */
function getMonthLabel(date) {
	const monthNames = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December'
	];
	const month = monthNames[date.getMonth()];
	const year = date.getFullYear();
	return `${month} ${year}`;
}

/**
 * Filters transactions by type
 * @param {Array} transactions
 * @param {string} type - 'credit' or 'debit'
 * @returns {Array}
 */
function getTransactionsByType(transactions, type) {
	return transactions.filter((t) => t.type === type);
}

/**
 * Sums transaction amounts
 * @param {Array} transactions
 * @returns {number}
 */
function sumTransactions(transactions) {
	return transactions.reduce((sum, t) => sum + t.amount, 0);
}

/**
 * Groups transactions by description and aggregates
 * @param {Array} transactions
 * @returns {Object} Object with total, count, and descriptions array
 */
function groupByDescription(transactions) {
	const descriptionMap = {};

	transactions.forEach((transaction) => {
		// Use "Orphan" for empty/null descriptions
		let desc = transaction.description?.trim() || '';
		if (desc === '') {
			desc = 'Orphan';
		}

		if (!descriptionMap[desc]) {
			descriptionMap[desc] = {
				name: desc,
				amount: 0,
				count: 0,
				isOrphan: desc === 'Orphan'
			};
		}

		descriptionMap[desc].amount += transaction.amount;
		descriptionMap[desc].count += 1;
	});

	// Convert to array
	let descriptions = Object.values(descriptionMap);

	// Separate orphans from regular descriptions
	const orphans = descriptions.filter((d) => d.isOrphan);
	const regular = descriptions.filter((d) => !d.isOrphan);

	// Sort regular descriptions by amount (highest first)
	regular.sort((a, b) => b.amount - a.amount);

	// Combine: regular descriptions first, then orphans at the end
	descriptions = [...regular, ...orphans];

	// Calculate totals
	const total = descriptions.reduce((sum, d) => sum + d.amount, 0);
	const count = transactions.length;

	return {
		total,
		count,
		descriptions
	};
}

/**
 * Paginates monthly data
 * @param {Array} monthlyData - Array of month objects
 * @param {number} page - Current page (1-indexed)
 * @param {number} itemsPerPage - Number of months per page
 * @returns {Object} Paginated data with metadata
 */
export function paginateMonths(monthlyData, page = 1, itemsPerPage = 3) {
	const totalMonths = monthlyData.length;
	const totalPages = Math.ceil(totalMonths / itemsPerPage);
	const currentPage = Math.max(1, Math.min(page, totalPages || 1));

	const startIndex = (currentPage - 1) * itemsPerPage;
	const endIndex = startIndex + itemsPerPage;
	const months = monthlyData.slice(startIndex, endIndex);

	return {
		months,
		currentPage,
		totalPages,
		totalMonths,
		hasNext: currentPage < totalPages,
		hasPrevious: currentPage > 1
	};
}
