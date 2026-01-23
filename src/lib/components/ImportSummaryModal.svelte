<script>
  import { createEventDispatcher } from 'svelte';

  export let fileName = '';
  export let totalRows = 0;
  export let validRows = 0;
  export let invalidRows = 0;
  export let completed = false;
  export let invalidRowsWithErrors = [];

  const dispatch = createEventDispatcher();

  function handleConfirm() {
    dispatch('confirm');
  }

  function handleCancel() {
    dispatch('cancel');
  }

  function handleDone() {
    dispatch('done');
  }

  let showAllErrors = false;
</script>

<div class="modal-overlay" on:click={!completed ? handleCancel : handleDone}>
  <div class="modal-content" on:click|stopPropagation>
    <h2 class="modal-title">{completed ? 'Import Complete' : 'Import Summary'}</h2>

    {#if !completed}
      <div class="summary-details">
        <p class="file-name">File: {fileName}</p>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">Total rows:</span>
            <span class="stat-value">{totalRows}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Valid rows:</span>
            <span class="stat-value valid">{validRows} ✓</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Invalid rows:</span>
            <span class="stat-value invalid">{invalidRows} ✗</span>
          </div>
        </div>

        {#if invalidRowsWithErrors.length > 0}
          <div class="errors-section">
            <div class="errors-header">
              <span class="errors-title">Invalid Rows Details</span>
              <button class="btn-toggle-errors" on:click={() => showAllErrors = !showAllErrors}>
                {showAllErrors ? 'Hide' : 'Show'}
              </button>
            </div>

            {#if showAllErrors}
              <div class="errors-list">
                {#each invalidRowsWithErrors.slice(0, 10) as invalidRow}
                  <div class="error-item">
                    <div class="error-row-number">Row {invalidRow.rowNumber}</div>
                    <div class="error-messages">
                      {#each invalidRow.errors as error}
                        <span class="error-message">• {error}</span>
                      {/each}
                    </div>
                  </div>
                {/each}

                {#if invalidRowsWithErrors.length > 10}
                  <div class="more-errors">
                    ... and {invalidRowsWithErrors.length - 10} more invalid rows
                  </div>
                {/if}
              </div>
            {/if}
          </div>
        {/if}
      </div>
      <div class="modal-actions">
        <button class="btn-cancel" on:click={handleCancel}>Cancel</button>
        <button
          class="btn-confirm"
          on:click={handleConfirm}
          disabled={validRows === 0}
        >
          Import
        </button>
      </div>
    {:else}
      <div class="summary-details completed">
        <p class="success-message">✓ Imported {validRows} transactions</p>
        {#if invalidRows > 0}
          <p class="warning-message">✗ Skipped {invalidRows} invalid rows</p>
        {/if}
      </div>
      <div class="modal-actions">
        <button class="btn-done" on:click={handleDone}>Done</button>
      </div>
    {/if}
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .modal-content {
    background: white;
    border-radius: 12px;
    padding: 24px;
    max-width: 500px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  }

  .modal-title {
    margin: 0 0 20px 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #1c1c1e;
    text-align: center;
  }

  .summary-details {
    margin-bottom: 24px;
  }

  .summary-details.completed {
    text-align: center;
  }

  .file-name {
    margin: 0 0 16px 0;
    font-size: 0.9rem;
    color: #666;
    word-break: break-all;
  }

  .stats-grid {
    display: grid;
    gap: 12px;
  }

  .stat-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 12px;
    background: #f5f5f7;
    border-radius: 8px;
  }

  .stat-label {
    font-size: 0.9rem;
    color: #666;
  }

  .stat-value {
    font-size: 0.9rem;
    font-weight: 600;
    color: #1c1c1e;
  }

  .stat-value.valid {
    color: #28a745;
  }

  .stat-value.invalid {
    color: #dc3545;
  }

  .errors-section {
    margin-top: 20px;
  }

  .errors-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .errors-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #dc3545;
  }

  .btn-toggle-errors {
    padding: 4px 12px;
    font-size: 0.8rem;
    background-color: #e5e5ea;
    color: #1c1c1e;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: opacity 0.2s ease;
  }

  .btn-toggle-errors:hover {
    opacity: 0.8;
  }

  .errors-list {
    background: #fff5f5;
    border: 1px solid #fed7d7;
    border-radius: 8px;
    padding: 12px;
    max-height: 300px;
    overflow-y: auto;
  }

  .error-item {
    padding: 8px 0;
    border-bottom: 1px solid #fed7d7;
  }

  .error-item:last-child {
    border-bottom: none;
  }

  .error-row-number {
    font-size: 0.85rem;
    font-weight: 600;
    color: #c53030;
    margin-bottom: 4px;
  }

  .error-messages {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .error-message {
    font-size: 0.8rem;
    color: #742a2a;
    padding-left: 8px;
  }

  .more-errors {
    padding: 8px;
    font-size: 0.85rem;
    color: #742a2a;
    text-align: center;
    font-style: italic;
  }

  .success-message {
    margin: 0 0 8px 0;
    font-size: 1.1rem;
    color: #28a745;
    font-weight: 500;
  }

  .warning-message {
    margin: 0;
    font-size: 0.95rem;
    color: #dc3545;
  }

  .modal-actions {
    display: flex;
    gap: 10px;
    justify-content: center;
  }

  .btn-cancel,
  .btn-confirm,
  .btn-done {
    padding: 12px 24px;
    font-size: 1rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: opacity 0.2s ease;
    min-width: 100px;
  }

  .btn-cancel {
    background-color: #e5e5ea;
    color: #1c1c1e;
  }

  .btn-cancel:hover {
    opacity: 0.8;
  }

  .btn-confirm {
    background-color: #28a745;
    color: white;
  }

  .btn-confirm:hover:not(:disabled) {
    opacity: 0.9;
  }

  .btn-confirm:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-done {
    background-color: #007bff;
    color: white;
  }

  .btn-done:hover {
    opacity: 0.9;
  }

  @media (max-width: 480px) {
    .modal-content {
      padding: 20px;
    }

    .modal-title {
      font-size: 1.3rem;
    }

    .modal-actions {
      flex-direction: column;
    }

    .btn-cancel,
    .btn-confirm,
    .btn-done {
      width: 100%;
    }
  }
</style>