<script>
  import { createEventDispatcher } from 'svelte';
  import { DEFAULT_CATEGORIES, getCategoryById } from '$lib/constants/categories.js';

  /** @type {string | null} */
  export let selectedCategoryId = null;
  /** @type {string | null} */
  export let suggestedCategoryId = null;

  const dispatch = createEventDispatcher();

  /** @param {string} categoryId */
  function handleCategorySelect(categoryId) {
    selectedCategoryId = categoryId === selectedCategoryId ? null : categoryId;
    dispatch('select', { categoryId: selectedCategoryId });
  }

  $: selectedName = getCategoryById(selectedCategoryId)?.name;
  $: suggestedName = suggestedCategoryId !== selectedCategoryId ? getCategoryById(suggestedCategoryId)?.name : null;
</script>

<div class="category-section" role="group" aria-label="Category">
  <span class="lbl">Category</span>
  <div class="stamps">
    {#each DEFAULT_CATEGORIES as category (category.id)}
      <button
        type="button"
        class="stamp-btn"
        class:selected={selectedCategoryId === category.id}
        class:suggested={suggestedCategoryId === category.id && selectedCategoryId !== category.id}
        aria-pressed={selectedCategoryId === category.id}
        aria-label={category.name}
        title={category.name}
        on:click={() => handleCategorySelect(category.id)}
      >
        <span class="stamp" aria-hidden="true">{category.name[0]}</span>
        <span class="name">{category.name}</span>
      </button>
    {/each}
  </div>
  {#if selectedName || suggestedName}
    <p class="gloss status">
      {#if selectedName}{selectedName} selected{/if}{#if selectedName && suggestedName} · {/if}{#if suggestedName}{suggestedName} suggested, tap to use{/if}
    </p>
  {/if}
</div>

<style>
  .category-section {
    margin-bottom: 12px;
  }

  .stamps {
    display: flex;
    gap: 4px;
    overflow-x: auto;
    padding: 6px 2px 2px;
    margin: 0 -2px;
    scrollbar-width: none;
  }

  .stamps::-webkit-scrollbar {
    display: none;
  }

  .stamp-btn {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    width: 58px;
    padding: 2px 0;
    background: none;
    border: 0;
    color: var(--ink-2);
  }

  .stamp {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 1.5px solid currentColor;
    display: grid;
    place-items: center;
    font-family: var(--font-display);
    font-size: 17px;
    line-height: 1;
  }

  .name {
    font-size: 12px;
    line-height: 1.1;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .selected {
    color: var(--cloth);
  }

  .selected .stamp {
    background: var(--cloth);
    border-color: var(--cloth);
    color: var(--cloth-text);
  }

  .selected .name {
    font-weight: 600;
  }

  .suggested .stamp {
    outline: 2px dashed var(--cloth);
    outline-offset: 2px;
  }

  .status {
    margin: 4px 0 0;
  }
</style>
