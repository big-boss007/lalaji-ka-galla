import { describe, it, expect } from 'vitest';
import { computeGallaSummary } from './gallaSummary.js';

/** @typedef {ReturnType<typeof computeGallaSummary>} Summary */

/**
 * Bundles + Change − Short must always equal the headline total.
 * @param {Summary} summary
 */
function expectAddsUp(summary) {
  expect(summary.totalBundlesValue + summary.totalLooseNotesValue - summary.totalShortValue).toBe(
    summary.totalValue
  );
}

/**
 * @param {Summary} summary
 * @param {number} denom
 */
const line = (summary, denom) => /** @type {Summary['lines'][number]} */ (summary.lines.find((l) => l.denom === denom));

describe('computeGallaSummary', () => {
  it('shows notes paid out without a matching credit as Short (the reported bug)', () => {
    const summary = computeGallaSummary([
      { type: 'add', amount: 1000, denom500: 2 },
      { type: 'subtract', amount: 300, denom200: 1, denom100: 1 },
    ]);

    expect(summary.totalValue).toBe(700);
    expect(summary.totalLooseNotesValue).toBe(1000);
    expect(summary.totalShortValue).toBe(300);
    expect(line(summary, 200).short).toBe(1);
    expect(line(summary, 100).short).toBe(1);
    expect(line(summary, 500).short).toBe(0);
    expectAddsUp(summary);
  });

  it('reports notes when only debits have denominations', () => {
    const summary = computeGallaSummary([{ type: 'subtract', amount: 300, denom200: 1, denom100: 1 }]);

    expect(summary.totalValue).toBe(-300);
    expect(summary.hasAnyNotes).toBe(true);
    expect(summary.totalShortValue).toBe(300);
    expectAddsUp(summary);
  });

  it('splits held notes into bundles of 100 and loose change', () => {
    const summary = computeGallaSummary([{ type: 'add', amount: 125 * 500, denom500: 125 }]);

    expect(line(summary, 500).bundles).toBe(1);
    expect(line(summary, 500).loose).toBe(25);
    expect(summary.totalBundlesValue).toBe(50000);
    expect(summary.totalLooseNotesValue).toBe(12500);
    expect(summary.totalShortValue).toBe(0);
    expectAddsUp(summary);
  });

  it('does not group a shortfall over 100 notes into bundles', () => {
    const summary = computeGallaSummary([{ type: 'subtract', amount: 150 * 100, denom100: 150 }]);

    expect(line(summary, 100).bundles).toBe(0);
    expect(line(summary, 100).short).toBe(150);
    expectAddsUp(summary);
  });

  it('is empty when there are no denominations or they cancel out', () => {
    expect(computeGallaSummary([]).hasAnyNotes).toBe(false);
    expect(computeGallaSummary([{ type: 'add', amount: 50 }]).hasAnyNotes).toBe(false);
    expect(
      computeGallaSummary([
        { type: 'add', amount: 500, denom500: 1 },
        { type: 'subtract', amount: 500, denom500: 1 },
      ]).hasAnyNotes
    ).toBe(false);
  });

  it('ignores missing or invalid counts (e.g. NaN saved as null)', () => {
    const summary = computeGallaSummary([
      { type: 'add', amount: 500, denom500: 1, denom200: null, denom100: undefined },
      { type: 'add', amount: 200, denom200: NaN },
    ]);

    expect(summary.totalValue).toBe(500);
    expectAddsUp(summary);
  });

  it('always adds up for random mixes of entries', () => {
    let seed = 42;
    const rand = (/** @type {number} */ n) => (seed = (seed * 16807) % 2147483647) % n;

    for (let run = 0; run < 200; run++) {
      const txs = Array.from({ length: 1 + rand(30) }, () => ({
        type: rand(2) ? 'add' : 'subtract',
        denom500: rand(250),
        denom200: rand(250),
        denom100: rand(250),
      }));
      expectAddsUp(computeGallaSummary(txs));
    }
  });
});
