<script>
  import { createEventDispatcher } from 'svelte';
  import { DEFAULT_CATEGORIES } from '$lib/constants/categories.js';

  export let selectedCategoryId = null;
  export let suggestedCategoryId = null;

  const dispatch = createEventDispatcher();

  function handleCategorySelect(categoryId) {
    selectedCategoryId = categoryId === selectedCategoryId ? null : categoryId;
    dispatch('select', { categoryId: selectedCategoryId });
  }
</script>

<div class="category-section">
  <label class="category-label">Category</label>
  <div class="category-chips-container">
    {#each DEFAULT_CATEGORIES as category}
      <button
        class="category-chip"
        class:selected={selectedCategoryId === category.id}
        class:suggested={suggestedCategoryId === category.id}
        on:click={() => handleCategorySelect(category.id)}
        aria-label={`Select ${category.name}`}
        title={category.name}
      >
        <span class="chip-emoji">{category.emoji}</span>
        <span class="chip-name">{category.name}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .category-section {
    margin-bottom: 16px;
  }

  .category-label {
    display: block;
    font-size: 0.85rem;
    font-weight: 500;
    color: #666;
    margin-bottom: 8px;
  }

  .category-chips-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 0;
  }

  .category-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: #f5f5f7;
    border: 2px solid transparent;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.85rem;
    color: #333;
    white-space: nowrap;
  }

  .category-chip:hover {
    background: #e8e8ea;
  }

  .category-chip.selected {
    background: #e8f4fd;
    border-color: #007bff;
    color: #007bff;
  }

  .category-chip.suggested {
    background: #fff8e1;
    border-color: #ffc107;
    box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.2);
  }

  .category-chip.suggested.selected {
    background: #fff3cd;
    border-color: #ffc107;
    box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.3);
  }

  .chip-emoji {
    font-size: 1rem;
    line-height: 1;
  }

  .chip-name {
    font-size: 0.85rem;
    font-weight: 500;
  }

  @media (max-width: 400px) {
    .category-chips-container {
      gap: 6px;
    }

    .category-chip {
      padding: 6px 10px;
      font-size: 0.8rem;
    }

    .chip-name {
      font-size: 0.8rem;
    }
  }
</style>