<script>
  import { currentBalance as globalCurrentBalance } from '$lib/stores/transactions.js';
  import { formatInr } from '$lib/utils/formatInr.js';

  /**
   * Optional balance to show. Defaults to the overall cash balance (Rokad).
   * @type {number | undefined}
   */
  export let balance = undefined;

  /** Small label above the figure. */
  export let label = 'Cash balance';

  $: displayBalance = balance !== undefined ? balance : $globalCurrentBalance;
  $: sign = displayBalance < 0 ? '−' : '';
</script>

<div class="balance-display">
  <span class="lbl">{label}</span>
  <span class="big-figure">{sign}₹{formatInr(Math.abs(displayBalance))}</span>
  <slot />
</div>

<style>
  .balance-display {
    padding: 6px 0 10px;
  }
</style>
