/**
 * Adds `runningBalanceAfter` to each transaction (store order: newest first).
 * An entry whose id is `skipId` (struck out, awaiting undo) is left out of the
 * sums and gets `runningBalanceAfter: null`.
 *
 * @param {Array<import('$lib/stores/transactions.js').Transaction>} transactions
 * @param {string | null} [skipId]
 */
export function withRunningBalance(transactions, skipId = null) {
  let balance = 0;
  const result = new Array(transactions.length);
  for (let i = transactions.length - 1; i >= 0; i--) {
    const tx = transactions[i];
    if (tx.id === skipId) {
      result[i] = { ...tx, runningBalanceAfter: null };
      continue;
    }
    balance += tx.type === 'add' ? tx.amount : -tx.amount;
    result[i] = { ...tx, runningBalanceAfter: balance };
  }
  return result;
}
