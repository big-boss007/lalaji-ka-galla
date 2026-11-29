<script>
  import { createEventDispatcher } from 'svelte';
  import Parchi from './Parchi.svelte';

  export let fileName = '';
  export let totalRows = 0;
  export let validRows = 0;
  export let invalidRows = 0;
  export let completed = false;
  /** @type {Array<{rowNumber: number, errors: string[]}>} */
  export let invalidRowsWithErrors = [];

  const SHOWN_ERRORS = 10;
  const dispatch = createEventDispatcher();
  const entries = (/** @type {number} */ n) => `${n} ${n === 1 ? 'entry' : 'entries'}`;
  const rows = (/** @type {number} */ n) => `${n} ${n === 1 ? 'row' : 'rows'}`;
</script>

{#if !completed}
  <Parchi title="Check before import" on:close={() => dispatch('cancel')}>
    <span class="lbl">{fileName}</span>
    <div class="stat"><span>Rows in file</span><span class="fig">{totalRows}</span></div>
    <div class="stat jama"><span>Ready to add</span><span class="fig">{validRows}</span></div>
    <div class="stat" class:kami={invalidRows > 0}><span>Will be skipped</span><span class="fig">{invalidRows}</span></div>

    {#if invalidRowsWithErrors.length > 0}
      <ul class="errors">
        {#each invalidRowsWithErrors.slice(0, SHOWN_ERRORS) as row (row.rowNumber)}
          <li><b>Row {row.rowNumber}</b> · {row.errors.join(', ')}</li>
        {/each}
      </ul>
      {#if invalidRowsWithErrors.length > SHOWN_ERRORS}
        <p class="gloss">and {rows(invalidRowsWithErrors.length - SHOWN_ERRORS)} more</p>
      {/if}
    {/if}

    <p class="gloss">Entries are added to your khata. Nothing already there is changed.</p>
    <div class="btn-row">
      <button type="button" class="btn btn-primary" on:click={() => dispatch('confirm')} disabled={validRows === 0}>
        {validRows === 0 ? 'Nothing to add' : `Add ${entries(validRows)}`}
      </button>
      <button type="button" class="btn btn-outline" on:click={() => dispatch('cancel')}>Cancel</button>
    </div>
  </Parchi>
{:else}
  <Parchi title="Import done" closeLabel="Close" on:close={() => dispatch('done')}>
    <div class="stat jama"><span>✓ {entries(validRows)} added</span></div>
    {#if invalidRows > 0}
      <div class="stat kami"><span>{rows(invalidRows)} skipped</span></div>
    {/if}
    <button type="button" class="btn btn-primary btn-block" on:click={() => dispatch('done')}>Done</button>
  </Parchi>
{/if}

<style>
  .stat {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    padding: 6px 0;
    font-size: 16px;
    border-bottom: 1px solid var(--rule);
  }

  .stat .fig {
    font-size: 19px;
  }

  .errors {
    list-style: none;
    margin: 10px 0 6px;
    padding: 0;
  }

  .errors li {
    font-size: 14px;
    line-height: 1.35;
    border-left: 2px solid var(--kami);
    padding: 3px 0 3px 10px;
    margin: 6px 0;
  }

  .errors b {
    color: var(--kami);
    font-weight: 600;
  }

  .gloss {
    margin: 10px 0 4px;
  }

  .btn-block {
    margin-top: 14px;
  }
</style>
