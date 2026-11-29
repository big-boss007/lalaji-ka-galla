/**
 * Galla screen maths: net note counts across all transactions, split into
 * bundles (of 100 notes), loose change, and a shortfall for any denomination
 * where more notes were recorded going out than coming in.
 *
 * Invariant: totalBundlesValue + totalLooseNotesValue - totalShortValue === totalValue
 */

export const DENOMINATIONS = /** @type {const} */ ([500, 200, 100]);
const NOTES_PER_BUNDLE = 100;

/**
 * @typedef {Object} DenominationLine
 * @property {500 | 200 | 100} denom
 * @property {number} net     Net note count (negative when more went out than came in)
 * @property {number} bundles Full bundles of 100 notes held
 * @property {number} loose   Loose notes held (outside bundles)
 * @property {number} short   Notes short (0 unless net is negative)
 */

/**
 * @param {Array<{ type: string, amount?: number, denom500?: number | null, denom200?: number | null, denom100?: number | null }>} transactions
 */
export function computeGallaSummary(transactions) {
  /** @type {Record<number, number>} */
  const net = { 500: 0, 200: 0, 100: 0 };

  for (const tx of transactions) {
    const factor = tx.type === 'add' ? 1 : -1;
    for (const denom of DENOMINATIONS) {
      const qty = tx[`denom${denom}`];
      if (typeof qty === 'number' && Number.isFinite(qty)) {
        net[denom] += qty * factor;
      }
    }
  }

  /** @type {DenominationLine[]} */
  const lines = DENOMINATIONS.map((denom) => {
    const held = Math.max(0, net[denom]);
    return {
      denom,
      net: net[denom],
      bundles: Math.floor(held / NOTES_PER_BUNDLE),
      loose: held % NOTES_PER_BUNDLE,
      short: Math.max(0, -net[denom]),
    };
  });

  const sum = (/** @type {(l: DenominationLine) => number} */ value) =>
    lines.reduce((total, line) => total + value(line), 0);

  return {
    lines,
    totalValue: sum((l) => l.net * l.denom),
    totalBundlesValue: sum((l) => l.bundles * l.denom * NOTES_PER_BUNDLE),
    totalLooseNotesValue: sum((l) => l.loose * l.denom),
    totalShortValue: sum((l) => l.short * l.denom),
    hasAnyNotes: lines.some((l) => l.net !== 0),
  };
}
