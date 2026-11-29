/**
 * Default categories for Lalaji Ka Galla
 * These are fixed and cannot be modified by users
 */

export const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Food', emoji: '🍔', color: '#FF6B6B' },
  { id: 'cat_transport', name: 'Transport', emoji: '🚗', color: '#4ECDC4' },
  { id: 'cat_income', name: 'Income', emoji: '💰', color: '#45B7D1' },
  { id: 'cat_entertainment', name: 'Entertainment', emoji: '🎬', color: '#96CEB4' },
  { id: 'cat_healthcare', name: 'Healthcare', emoji: '🏥', color: '#FFEAA7' },
  { id: 'cat_shopping', name: 'Shopping', emoji: '🛒', color: '#DDA0DD' },
  { id: 'cat_utilities', name: 'Utilities', emoji: '📱', color: '#FFA07A' },
  { id: 'cat_misc', name: 'Misc', emoji: '📦', color: '#95A5A6' }
];

/**
 * @typedef {{ id: string, name: string, emoji: string, color: string }} Category
 */

/**
 * Get category by ID
 * @param {string | null | undefined} categoryId - The category ID
 * @returns {Category | null} The category object or null if not found
 */
export function getCategoryById(categoryId) {
  return DEFAULT_CATEGORIES.find(cat => cat.id === categoryId) || null;
}

/**
 * Get category by name (case-insensitive)
 * @param {string} categoryName - The category name
 * @returns {Category | null} The category object or null if not found
 */
export function getCategoryByName(categoryName) {
  if (!categoryName) return null;
  return DEFAULT_CATEGORIES.find(
    cat => cat.name.toLowerCase() === categoryName.toLowerCase()
  ) || null;
}

/**
 * Get the "Misc" category (fallback for uncategorized)
 * @returns {Category} The Misc category
 */
export function getMiscCategory() {
  return /** @type {Category} */ (getCategoryById('cat_misc'));
}