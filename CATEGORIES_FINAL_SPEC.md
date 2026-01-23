# Categories Feature - Final Specification

## Overview
Add category management to Lalaji Ka Galla. Categories help organize transactions, enable better analytics, and provide smart auto-suggestions based on transaction descriptions.

---

## Decisions Made

| Question | Decision |
|----------|----------|
| Color Palette | Preset colors only (stick to global design guidelines) |
| Category Icons | Fixed emojis per category |
| Management Screen | None - Fixed categories, no user customization |
| Category Input | Horizontal scrollable chips (tap to select) |
| AI/ML Auto-suggest | Basic - highlight suggested category |
| Uncategorized | Auto-assign "Misc" if no category selected |
| Month Tab Style | Same structure as "By Description" |
| Data Storage | Add `categoryId` to Transaction object |
| Export | Add "Category" column |
| Import | Match by name (skip if not found) |
| Analytics | None in first version |
| Delete Behavior | N/A (fixed categories cannot be deleted) |

---

## Pre-Built Categories (Fixed)

| Category | Emoji | Color |
|----------|-------|-------|
| Food | 🍔 | #FF6B6B |
| Transport | 🚗 | #4ECDC4 |
| Income | 💰 | #45B7D1 |
| Entertainment | 🎬 | #96CEB4 |
| Healthcare | 🏥 | #FFEAA7 |
| Shopping | 🛒 | #DDA0DD |
| Utilities | 📱 | #FFA07A |
| Misc | 📦 | #95A5A6 |

---

## UI Specifications

### Home Screen - Transaction Form

```
┌─────────────────────────────────────┐
│  Amount (INR)*  ₹1,00,000            │
│  Description     Salary             │
│                                      │
│  Category                             │
│  [💰 Food] [🚗 Transport] [💰 Income]│  ← Horizontal chips
│  [🎬 Enter.] [🏥 Health] [🛒 Shop] │     (scrollable)
│  [📱 Utilit.] [📦 Misc]              │
│                                      │
│  Date*           23 Jan 2026         │
│  Denominations   [inputs...]        │
├─────────────────────────────────────┤
│  [Credit]          [Debit]          │
└─────────────────────────────────────┘
```

**Behavior:**
- Category is optional
- Default: No category selected
- Tap chip to select (highlighted border/background)
- Selected chip shows active state
- Chips scroll horizontally on mobile
- Show emoji + name (truncated if needed on small screens)

---

### AI/ML Auto-Suggestion

**Trigger:** On blur (when user leaves description field)

**Behavior:**
- System analyzes description text
- Suggested category gets highlighted (border + glow effect)
- User can tap suggested chip or choose different one
- If no match, no highlight

**Keyword Matching Rules:**
| Keywords | Category |
|----------|----------|
| lunch, dinner, breakfast, food, meal, restaurant, cafe, grocery, pizza, burger | Food |
| uber, taxi, cab, petrol, fuel, metro, bus, train, transport, travel | Transport |
| salary, income, bonus, dividend, refund, payment received | Income |
| movie, cinema, concert, game, entertainment, fun, show | Entertainment |
| doctor, hospital, medicine, pharmacy, health, medical | Healthcare |
| shopping, mall, amazon, flipkart, clothes, shoes, electronics | Shopping |
| bill, electricity, water, internet, phone, recharge, rent | Utilities |
| (anything else) | Misc |

---

### Month Screen - Tabs

```
┌─────────────────────────────────────┐
│  [By Description]  [By Category]    │  ← TABS
├─────────────────────────────────────┤
│  January 2026                        │
│  Net: +₹50,000 • 11 transactions    │
│                                      │
│  💰 Income                           │
│  Total: ₹50,000 • 2 txns            │
│  • Salary                    ₹45,000 │
│  • Freelance                 ₹5,000  │
│                                      │
│  🍔 Food                              │
│  Total: ₹2,500 • 3 txns             │
│  • Lunch                      ₹800   │
│  • Groceries                  ₹1,200 │
│  • Dinner                     ₹500   │
│                                      │
│  🚗 Transport                         │
│  Total: ₹1,000 • 2 txns             │
│  • Uber ride                  ₹600   │
│  • Petrol                     ₹400   │
└─────────────────────────────────────┘
```

**Structure (same as By Description):**
- Month header with net change and count
- Categories sorted by total amount (highest first)
- Each category shows:
  - Category icon + name
  - Total amount and transaction count
  - List of descriptions with amounts
- Uncategorized transactions in "📦 Misc"

---

### Transaction List Display

**Home Screen:**
```
┌─────────────────────────────────────┐
│  💰 Income  |  Salary                │
│  23 Jan 2026                         │
│  ₹45,000                              │
└─────────────────────────────────────┘
```

**Modify Entries:**
```
┌─────────────────────────────────────┐
│  💰 Income  |  Salary                │
│  23 Jan 2026  |  Bal: ₹45,000        │
│  ₹45,000     |  [Edit] [Delete]     │
└─────────────────────────────────────┘
```

**Behavior:**
- Show category icon + name above description
- Gray color for uncategorized (no category badge)
- Same styling for both screens

---

## Technical Implementation

### Data Structures

```javascript
// Category (constant, not stored)
const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Food', emoji: '🍔', color: '#FF6B6B' },
  { id: 'cat_transport', name: 'Transport', emoji: '🚗', color: '#4ECDC4' },
  { id: 'cat_income', name: 'Income', emoji: '💰', color: '#45B7D1' },
  { id: 'cat_entertainment', name: 'Entertainment', emoji: '🎬', color: '#96CEB4' },
  { id: 'cat_healthcare', name: 'Healthcare', emoji: '🏥', color: '#FFEAA7' },
  { id: 'cat_shopping', name: 'Shopping', emoji: '🛒', color: '#DDA0DD' },
  { id: 'cat_utilities', name: 'Utilities', emoji: '📱', color: '#FFA07A' },
  { id: 'cat_misc', name: 'Misc', emoji: '📦', color: '#95A5A6' }
];

// Transaction with category
{
  id: "...",
  amount: 1000,
  type: "add",
  date: "2026-01-23",
  description: "Lunch",
  categoryId: "cat_food",  // NEW - optional
  denom500: 2,
  denom200: 0,
  denom100: 0
}
```

---

### New Files to Create

1. **`src/lib/constants/categories.js`** - Default categories constant
2. **`src/lib/utils/categorySuggestions.js`** - Keyword matching logic
3. **`src/lib/components/CategoryChips.svelte`** - Reusable category chips component

---

### Files to Modify

1. **`src/lib/stores/transactions.js`**
   - Add `categoryId` to Transaction type
   - Update `addTransaction` to accept categoryId

2. **`src/routes/+page.svelte`**
   - Add CategoryChips component to TransactionForm
   - Handle category selection state
   - Trigger suggestion on description blur

3. **`src/routes/month/+page.svelte`**
   - Add tabs (By Description | By Category)
   - Create `groupTransactionsByCategory()` utility
   - Render category-grouped data

4. **`src/lib/components/TransactionItem.svelte`**
   - Display category badge above description

5. **`src/lib/components/AdminTransactionItem.svelte`**
   - Display category badge above description

6. **`src/routes/modify-entries/+page.svelte`**
   - Add "Category" column to Excel export
   - Handle category during import (match by name)

---

### Category Suggestion Logic

```javascript
// src/lib/utils/categorySuggestions.js

const KEYWORD_MAP = {
  food: ['lunch', 'dinner', 'breakfast', 'food', 'meal', 'restaurant', 'cafe', 'grocery', 'pizza', 'burger'],
  transport: ['uber', 'taxi', 'cab', 'petrol', 'fuel', 'metro', 'bus', 'train', 'transport', 'travel'],
  income: ['salary', 'income', 'bonus', 'dividend', 'refund', 'payment received'],
  entertainment: ['movie', 'cinema', 'concert', 'game', 'entertainment', 'fun', 'show'],
  healthcare: ['doctor', 'hospital', 'medicine', 'pharmacy', 'health', 'medical'],
  shopping: ['shopping', 'mall', 'amazon', 'flipkart', 'clothes', 'shoes', 'electronics'],
  utilities: ['bill', 'electricity', 'water', 'internet', 'phone', 'recharge', 'rent']
};

function suggestCategory(description) {
  if (!description) return null;

  const lowerDesc = description.toLowerCase();

  for (const [categoryId, keywords] of Object.entries(KEYWORD_MAP)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        return categoryId;
      }
    }
  }

  return 'cat_misc'; // Default to Misc
}

export { suggestCategory, KEYWORD_MAP };
```

---

### Month Screen - Category Grouping

```javascript
// src/lib/utils/categoryGrouping.js

function groupTransactionsByCategory(transactions) {
  const categoryMap = {};

  for (const tx of transactions) {
    const categoryId = tx.categoryId || 'cat_misc';
    const category = getCategoryById(categoryId);

    if (!categoryMap[categoryId]) {
      categoryMap[categoryId] = {
        category,
        transactions: [],
        total: 0
      };
    }

    categoryMap[categoryId].transactions.push(tx);
    categoryMap[categoryId].total += tx.amount;
  }

  // Convert to array and sort by total (highest first)
  return Object.values(categoryMap)
    .sort((a, b) => b.total - a.total)
    .map(cat => ({
      ...cat,
      transactionCount: cat.transactions.length
    }));
}
```

---

### Export Format (Updated)

| Column | Example |
|--------|---------|
| Date | 23 Jan 2026 |
| Description | Lunch |
| Amount | 500 |
| Type | Debit |
| Category | Food | ← NEW |
| ₹500 Notes | 1 |
| ₹200 Notes | 0 |
| ₹100 Notes | 0 |
| ID | abc-123 |

---

### Import Behavior

- If "Category" column exists:
  - Match by category name (case-insensitive)
  - If match found, assign categoryId
  - If no match, skip category (leave as null/undefined)
- If "Category" column missing:
  - Leave categoryId as null/undefined
  - Will show as "Misc" in display

---

## Additional Decisions

| Question | Decision |
|----------|----------|
| Edit Transaction Modal | Yes - Show category chips in edit modal |
| Category Display in Lists | Don't show category in lists |
| Default Category Behavior | None selected - User must choose |

---

## Final Implementation Plan

### Files to Create
1. `src/lib/constants/categories.js` - Default categories constant
2. `src/lib/utils/categorySuggestions.js` - Keyword matching logic
3. `src/lib/utils/categoryGrouping.js` - Category grouping for Month screen
4. `src/lib/components/CategoryChips.svelte` - Reusable category chips component

### Files to Modify
1. `src/lib/stores/transactions.js` - Add categoryId to Transaction type
2. `src/routes/+page.svelte` - Add CategoryChips to TransactionForm
3. `src/routes/month/+page.svelte` - Add tabs and "By Category" view
4. `src/lib/components/EditTransactionModal.svelte` - Add category chips
5. `src/routes/modify-entries/+page.svelte` - Add category to export/import

### Implementation Order
1. Create categories constant and suggestion utility
2. Update transactions store to support categoryId
3. Create CategoryChips component
4. Update TransactionForm to use CategoryChips
5. Update EditTransactionModal to use CategoryChips
6. Update Month screen with tabs and category grouping
7. Update export/import to handle category
8. Update memory bank documentation