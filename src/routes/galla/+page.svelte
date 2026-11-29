<script>
  import { transactions, currentBalance } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';
  import { computeGallaSummary } from '$lib/utils/gallaSummary.js';
  import BalanceDisplay from '$lib/components/BalanceDisplay.svelte';
  import EmptyLedger from '$lib/components/EmptyLedger.svelte';

  $: summary = computeGallaSummary($transactions);
  $: shortLines = summary.lines.filter((l) => l.short > 0);
  /** Cash recorded without notes: the gap between Rokad and the drawer. */
  $: gap = $currentBalance - summary.totalValue;

  /** @param {number} n */
  const signed = (n) => `${n < 0 ? '−' : ''}${formatInr(Math.abs(n))}`;
  /** @param {number} n */
  const notes = (n) => `${n} ${n === 1 ? 'note' : 'notes'}`;
</script>

<svelte:head>
  <title>Galla - Lalaji Ka Galla</title>
</svelte:head>

<BalanceDisplay balance={summary.totalValue} label="Notes in the drawer">
  {#if summary.hasAnyNotes && gap !== 0}
    <span class="lbl">Rokad ₹{signed($currentBalance)} · ₹{formatInr(Math.abs(gap))} {gap > 0 ? 'received' : 'paid out'} without notes</span>
  {/if}
</BalanceDisplay>

{#if summary.hasAnyNotes}
  <table class="galla">
    <thead>
      <tr><th scope="col">Note</th><th scope="col" class="r">Gaddi</th><th scope="col" class="r">Khulla</th><th scope="col" class="r">Rakam</th></tr>
    </thead>
    <tbody>
      {#each summary.lines as line (line.denom)}
        {#if line.net !== 0}
          <tr class:kami={line.net < 0}>
            <th scope="row"><i class="note-swatch note-{line.denom}"></i>₹{line.denom}</th>
            <td class="r">{line.bundles || '–'}</td>
            <td class="r">{line.net < 0 ? `−${line.short}` : line.loose}</td>
            <td class="r fig">{signed(line.net * line.denom)}</td>
          </tr>
        {/if}
      {/each}
    </tbody>
    <tfoot>
      <tr><th scope="row">Jod</th><td></td><td></td><td class="r fig">₹{signed(summary.totalValue)}</td></tr>
    </tfoot>
  </table>

  {#if shortLines.length > 0}
    <p class="errbox">
      <b>Kami:</b>
      {shortLines.map((l) => `${notes(l.short)} of ₹${l.denom}`).join(' and ')}
      {shortLines.length === 1 && shortLines[0].short === 1 ? 'was' : 'were'} paid out but never recorded coming in. Usually this is change you received that wasn't entered.
    </p>
  {/if}

  <p class="gloss">
    Gaddi = bundle of 100 notes (₹{formatInr(summary.totalBundlesValue)}) · Khulla = loose notes (₹{formatInr(summary.totalLooseNotesValue)})
  </p>
{:else}
  <EmptyLedger title="Galla khaali hai" picture="drawer">
    No notes recorded yet. Fill in the Notes row when you save an entry, and the drawer will be counted here.
  </EmptyLedger>
{/if}

<style>
  .galla {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 12px;
    font-size: 16px;
  }

  th,
  td {
    padding: 6px 4px;
    border-bottom: 1px solid var(--rule);
    text-align: left;
    font-weight: 400;
    white-space: nowrap;
  }

  thead th {
    font-size: 13px;
    color: var(--ink-2);
    border-bottom: 1px solid var(--ink);
  }

  tbody th .note-swatch {
    margin-right: 8px;
    vertical-align: -1px;
  }

  td.fig {
    font-size: 18px;
  }

  tr.kami th,
  tr.kami td {
    color: var(--kami);
  }

  tfoot th,
  tfoot td {
    font-family: var(--font-display);
    font-size: 20px;
    border-top: 1.5px solid var(--ink);
    border-bottom: 4px double var(--ink);
  }

  .r {
    text-align: right;
  }

  .errbox b {
    font-weight: 600;
  }
</style>
