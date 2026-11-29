<script>
  import { createEventDispatcher } from 'svelte';
  import { formatInr } from '$lib/utils/formatInr.js';

  /** Ids must stay `${idPrefix}denom500` etc.: the forms check focus by id. */
  export let idPrefix = '';
  export let d500 = '';
  export let d200 = '';
  export let d100 = '';
  /** Validation message from the parent form; empty when the notes match. */
  export let error = '';

  const dispatch = createEventDispatcher();

  $: notes = [
    { denom: 500, value: d500 },
    { denom: 200, value: d200 },
    { denom: 100, value: d100 }
  ];
  $: total = notes.reduce((sum, n) => sum + (parseInt(String(n.value)) || 0) * n.denom, 0);
</script>

<div class="notes-block">
  <span class="lbl">Notes</span>
  <div class="counters">
    <div class="counter" class:invalid={!!error}>
      <label class="head" for="{idPrefix}denom500"><i class="note-swatch note-500"></i>₹500</label>
      <input type="number" inputmode="numeric" id="{idPrefix}denom500" bind:value={d500} on:input={() => dispatch('change', 500)} placeholder="0" min="0" />
      {#if d500 && d500 !== '0'}<button type="button" class="reset" on:click={() => dispatch('reset', 500)} aria-label="Reset ₹500 count">↺</button>{/if}
    </div>
    <div class="counter" class:invalid={!!error}>
      <label class="head" for="{idPrefix}denom200"><i class="note-swatch note-200"></i>₹200</label>
      <input type="number" inputmode="numeric" id="{idPrefix}denom200" bind:value={d200} on:input={() => dispatch('change', 200)} placeholder="0" min="0" />
      {#if d200 && d200 !== '0'}<button type="button" class="reset" on:click={() => dispatch('reset', 200)} aria-label="Reset ₹200 count">↺</button>{/if}
    </div>
    <div class="counter" class:invalid={!!error}>
      <label class="head" for="{idPrefix}denom100"><i class="note-swatch note-100"></i>₹100</label>
      <input type="number" inputmode="numeric" id="{idPrefix}denom100" bind:value={d100} on:input={() => dispatch('change', 100)} placeholder="0" min="0" />
      {#if d100 && d100 !== '0'}<button type="button" class="reset" on:click={() => dispatch('reset', 100)} aria-label="Reset ₹100 count">↺</button>{/if}
    </div>
  </div>
  {#if error}
    <p class="errbox" role="alert">{error}</p>
  {:else if total > 0}
    <p class="okline">Jod ₹{formatInr(total)} ✓ matches amount</p>
  {/if}
</div>

<style>
  .notes-block {
    margin-bottom: 8px;
  }

  .counters {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 4px 0 6px;
  }

  .counter {
    position: relative;
    display: grid;
    gap: 2px;
    padding: 6px 8px 4px;
    border: 1px solid var(--rule);
    border-radius: 4px;
    background: #fff8e8;
  }

  .counter.invalid {
    border-color: var(--kami);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: var(--ink-2);
  }

  .counter input {
    border-bottom: 0;
    min-height: 30px;
    padding: 0;
    font-family: var(--font-display);
    font-size: 20px;
    -moz-appearance: textfield;
    appearance: textfield;
  }

  .counter input::-webkit-outer-spin-button,
  .counter input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .counter input:focus {
    box-shadow: none;
  }

  .counter:focus-within {
    border-color: var(--cloth);
  }

  .reset {
    position: absolute;
    right: 2px;
    bottom: 2px;
    width: 32px;
    height: 32px;
    border: 0;
    background: none;
    color: var(--ink-2);
    font-size: 16px;
  }
</style>
