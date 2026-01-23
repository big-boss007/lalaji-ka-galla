# Categories Feature Specification

## Overview
Add category management to Lalaji Ka Galla. Categories help organize transactions, enable better analytics, and provide smart auto-suggestions based on transaction descriptions.

---

## Pre-Built Categories

| Category | Default Emoji | Default Color |
|----------|---------------|---------------|
| Food | 🍔 | #FF6B6B (Red) |
| Transport | 🚗 | #4ECDC4 (Teal) |
| Income | 💰 | #45B7D1 (Blue) |
| Entertainment | 🎬 | #96CEB4 (Green) |
| Healthcare | 🏥 | #FFEAA7 (Yellow) |
| Shopping | 🛒 | #DDA0DD (Purple) |
| Utilities | 📱 | #FFA07A (Orange) |
| Misc | 📦 | #95A5A6 (Gray) |

---

## Questions & Decisions Needed

### 1. Category Color Palette
**Question:** How should colors be assigned?

**Options:**
- **Option A**: Preset palette only - 8 fixed colors, user cannot change
- **Option B**: Preset palette + custom - User can pick from preset OR choose custom hex color
- **Option C**: Auto-assign colors - System assigns colors from palette, user can reorder but not change colors

**Considerations:**
- Preset palette is simpler and ensures good contrast
- Custom colors give more personalization but can lead to poor accessibility
- Auto-assign is easiest for new users

---

### 2. Category Icons/Emojis
**Question:** How should category icons work?

**Options:**
- **Option A**: Fixed emojis per category - Cannot be changed
- **Option B**: Custom emojis - User can change emoji for each category
- **Option C**: Icon library - Use SVG icons instead of emojis

**Considerations:**
- Emojis are simple and universally supported
- Custom emojis allow personalization
- SVG icons look more professional but require more assets

---

### 3. Category Management Screen
**Question:** How should users manage categories?

**Options:**
- **Option A**: No separate screen - Inline editing in transaction form
- **Option B**: Dedicated "Categories" screen - Full CRUD for categories
- **Option C**: Settings sub-section - Categories managed within User/Settings

**Features needed in management:**
- Rename category
- Change color (if allowed)
- Change emoji (if allowed)
- Delete category (what happens to existing transactions?)
- Reorder categories

---

### 4. Category Field in Transaction Form
**Question:** How should the category input behave?

**Options:**
- **Option A**: Dropdown select - Always shows all categories
- **Option B**: Autocomplete - Type to search, shows suggestions
- **Option C**: Combined - Dropdown + autocomplete + "None" option
- **Option D**: Chips - Horizontal scrollable chips of all categories

**Required behavior:**
- Category is optional or mandatory?
- Default category selection (or none)?
- Show category icon + name

---

### 5. AI/ML Auto-Suggestion Implementation
**Question:** How should auto-suggestion work?

**Options:**
- **Option A**: Keyword matching - Simple rules (e.g., "lunch" → Food, "uber" → Transport)
- **Option B**: Local ML model - TensorFlow.js running in browser
- **Option C**: External API - Call to OpenAI/Anthropic for classification
- **Option D**: Learn from history - Remember past assignments for similar descriptions

**Considerations:**
- Keyword matching is simple and reliable
- Local ML is heavy but offline-capable
- External API requires internet and has costs
- Learn from history is privacy-friendly and improves over time

**Trigger behavior:**
- Suggest immediately when typing description?
- Suggest after user stops typing (debounce)?
- Suggest on blur (when leaving description field)?

**Acceptance behavior:**
- Auto-apply suggestion without asking?
- Show suggestion with "Apply" button?
- Highlight suggested category in dropdown?

---

### 6. Uncategorized Transactions
**Question:** How to handle transactions without a category?

**Options:**
- **Option A**: Show as "Uncategorized" with gray color
- **Option B**: Hide from category views, show in "All"
- **Option C**: Require category - Cannot save without selecting one
- **Option D**: Auto-assign "Misc" if no category selected

---

### 7. Month Screen Tabs
**Question:** How should the "By Category" tab work?

**Structure:**
```
January 2026
├── Food
│   ├── Lunch at cafe
│   ├── Groceries
│   └── Restaurant dinner
├── Transport
│   ├── Uber ride
│   └── Petrol
└── Income
    ├── Salary
    └── Freelance
```

**Options for display:**
- **Option A**: Same structure as "By Description" but grouped by category
- **Option B**: Show category totals only, expand to see transactions
- **Option C**: Show category with top 3 transactions, "View all" button
- **Option D**: Collapsible categories (expand/collapse each category)

**Sort order:**
- Alphabetical by category name?
- By total amount (highest first)?
- By transaction count (most first)?
- User-defined order?

---

### 8. Category Data Storage
**Question:** How to store categories and transaction-category relationships?

**Options:**
- **Option A**: Add `categoryId` to Transaction object
- **Option B**: Add `categoryName` to Transaction object
- **Option C**: Add `category` object to Transaction (id, name, color, emoji)

**Categories storage:**
- Separate `categories` store with localStorage?
- Store in transactions store as derived data?
- Hardcoded categories array (no user customization)?

---

### 9. Export with Categories
**Question:** Should Excel/CSV export include categories?

**Options:**
- **Option A**: Add "Category" column to export
- **Option B**: Add "Category" and "Category Color" columns
- **Option C**: No category export (keep format backward compatible)

---

### 10. Import with Categories
**Question:** How to handle categories during import?

**Options:**
- **Option A**: If "Category" column exists, match by name (create if not found)
- **Option B**: If "Category" column exists, match by name (skip if not found)
- **Option C**: Ignore category column during import
- **Option D**: Map categories via UI after import

---

### 11. Category Analytics (Future Scope)
**Question:** Should we include basic category analytics now?

**Options:**
- **Option A**: No analytics in first version
- **Option B**: Simple summary - Total by category (current month)
- **Option C**: Full analytics - Trends, comparisons, charts

---

### 12. Delete Category Behavior
**Question:** What happens when a category is deleted?

**Options:**
- **Option A**: Prevent deletion if transactions exist
- **Option B**: Move all transactions to "Uncategorized"
- **Option C**: Move all transactions to "Misc"
- **Option D**: Ask user which category to reassign to

---

## Proposed UI Changes

### Home Screen - Transaction Form
```
┌─────────────────────────────────────┐
│  Amount (INR)*  ₹1,00,000            │
│  Description     Salary             │
│  Category        💰 Income ▼        │  ← NEW FIELD
│  Date*           23 Jan 2026         │
│  Denominations   [inputs...]        │
├─────────────────────────────────────┤
│  [Credit]          [Debit]          │
└─────────────────────────────────────┘
```

### Month Screen - Tabs
```
┌─────────────────────────────────────┐
│  [By Description]  [By Category]    │  ← TABS
├─────────────────────────────────────┤
│  January 2026                        │
│  Net: +₹50,000 • 11 transactions    │
│                                      │
│  💰 Income                           │
│  Total: ₹50,000 • 2 transactions     │
│  • Salary                    ₹45,000 │
│  • Freelance                 ₹5,000  │
│                                      │
│  🍔 Food                              │
│  Total: ₹2,500 • 3 transactions      │
│  • Lunch                      ₹800   │
│  • Groceries                  ₹1,200 │
│  • Dinner                     ₹500   │
└─────────────────────────────────────┘
```

### Transaction List Display
```
┌─────────────────────────────────────┐
│  🍔 Food  |  Salary                 │
│  23 Jan 2026                         │
│  ₹45,000                              │
└─────────────────────────────────────┘
```
Show category icon + name above description

---

## Technical Implementation Plan

### New Files to Create
1. `src/lib/stores/categories.js` - Category store with localStorage
2. `src/lib/utils/categorySuggestions.js` - AI/ML suggestion logic
3. `src/routes/categories/+page.svelte` - Category management screen (if needed)

### Files to Modify
1. `src/lib/stores/transactions.js` - Add categoryId to Transaction type
2. `src/routes/+page.svelte` - Add Category field to TransactionForm
3. `src/routes/month/+page.svelte` - Add tabs and "By Category" view
4. `src/lib/components/TransactionItem.svelte` - Display category
5. `src/routes/modify-entries/+page.svelte` - Add category to export/import

### Data Structures

```javascript
// Category object
{
  id: "cat_food_123",
  name: "Food",
  emoji: "🍔",
  color: "#FF6B6B",
  isDefault: true,
  order: 0
}

// Transaction with category
{
  id: "...",
  amount: 1000,
  type: "add",
  date: "2026-01-23",
  description: "Lunch",
  categoryId: "cat_food_123",  // NEW
  denom500: 2,
  denom200: 0,
  denom100: 0
}
```

---

## Open Decisions

Please review the questions above (1-12) and provide your preferences. Once decisions are made, I'll create the final specification and proceed with implementation.

### Priority Questions (need answers first):
1. Category Color Palette (preset vs custom)
2. Category Management Screen (separate vs inline)
3. Category Field in Form (dropdown vs autocomplete vs chips)
4. AI/ML Implementation approach (keyword vs learn from history vs API)
5. Month Screen Tab display style (full list vs collapsible)