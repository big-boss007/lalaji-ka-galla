import { DEFAULT_CATEGORIES, getMiscCategory } from '$lib/constants/categories.js';

/**
 * Keyword mapping for category suggestions
 * Maps keywords to category IDs
 */
const KEYWORD_MAP = {
  cat_food: ['lunch', 'dinner', 'breakfast', 'food', 'meal', 'restaurant', 'cafe', 'grocery', 'pizza', 'burger', 'snack', 'coffee', 'tea', 'juice', 'milk', 'bread', 'rice', 'vegetables', 'fruits'],
  cat_transport: ['uber', 'taxi', 'cab', 'petrol', 'fuel', 'metro', 'bus', 'train', 'transport', 'travel', 'flight', 'airplane', 'rickshaw', 'auto', 'bike', 'car', 'parking', 'toll'],
  cat_income: ['salary', 'income', 'bonus', 'dividend', 'refund', 'payment received', 'interest', 'commission', 'freelance', 'cashback'],
  cat_entertainment: ['movie', 'cinema', 'concert', 'game', 'entertainment', 'fun', 'show', 'netflix', 'spotify', 'subscription', 'pub', 'club', 'party', 'event', 'ticket'],
  cat_healthcare: ['doctor', 'hospital', 'medicine', 'pharmacy', 'health', 'medical', 'clinic', 'dentist', 'eye', 'checkup', 'lab', 'test', 'insurance', 'gym', 'yoga'],
  cat_shopping: ['shopping', 'mall', 'amazon', 'flipkart', 'clothes', 'shoes', 'electronics', 'gadgets', 'furniture', 'gift', 'online', 'store', 'market'],
  cat_utilities: ['bill', 'electricity', 'water', 'internet', 'phone', 'recharge', 'rent', 'maintenance', 'gas', 'cable', 'wifi', 'mobile', 'postpaid']
};

/**
 * Suggest a category based on description text
 * Uses keyword matching to find the most relevant category
 *
 * @param {string} description - The transaction description
 * @returns {string|null} The category ID or null if no match found
 */
export function suggestCategory(description) {
  if (!description || typeof description !== 'string') {
    return null;
  }

  const lowerDesc = description.toLowerCase().trim();

  // Check each category's keywords
  for (const [categoryId, keywords] of Object.entries(KEYWORD_MAP)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword.toLowerCase())) {
        return categoryId;
      }
    }
  }

  // No match found
  return null;
}

/**
 * Get suggested category object
 *
 * @param {string} description - The transaction description
 * @returns {Object|null} The category object or null if no match
 */
export function getSuggestedCategory(description) {
  const categoryId = suggestCategory(description);
  if (!categoryId) return null;

  return DEFAULT_CATEGORIES.find(cat => cat.id === categoryId) || null;
}

/**
 * Get all keywords for a category
 *
 * @param {string} categoryId - The category ID
 * @returns {Array<string>} Array of keywords for the category
 */
export function getKeywordsForCategory(categoryId) {
  return KEYWORD_MAP[categoryId] || [];
}

/**
 * Check if a description matches a specific category
 *
 * @param {string} description - The transaction description
 * @param {string} categoryId - The category ID to check against
 * @returns {boolean} True if the description matches the category
 */
export function matchesCategory(description, categoryId) {
  const suggestedId = suggestCategory(description);
  return suggestedId === categoryId;
}