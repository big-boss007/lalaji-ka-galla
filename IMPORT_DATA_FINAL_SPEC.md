# Import Data Feature - Final Specification

## Overview
Add an "Import" feature to the Modify Entries screen that allows users to import transactions from Excel (.xlsx) or CSV files. This complements the existing "Export" functionality.

---

## Decisions Made

| Question | Decision |
|----------|----------|
| File Format | Both Excel (.xlsx) and CSV |
| Import Behavior | Append (add to existing transactions) |
| Validation | Skip invalid rows, show summary of what happened |
| Date Format | Strict - DD MMM YYYY (same as export format) |
| Column Mapping | Exact match only |
| Duplicate Detection | None - import all rows |
| Confirmation | Simple summary screen before and after import |
| Error Reporting | Simple, optimized for mobile viewport |
| File Size Limits | No limit |
| Progress | Percentage indicator |
| Denominations | Optional (default to 0 if missing) |
| Type Values | Only "Credit" or "Debit" |

---

## Required Column Names (Exact Match Required)

| Column | Format | Required | Notes |
|--------|--------|----------|-------|
| Date | DD MMM YYYY (e.g., "23 Jan 2026") | Yes | Must match export format |
| Description | Text | Yes | Can be empty string |
| Amount | Number (can be positive or negative) | Yes | Signed number |
| Type | "Credit" or "Debit" | Yes | Case-sensitive |
| ₹500 Notes | Number | No | Default to 0 if missing |
| ₹200 Notes | Number | No | Default to 0 if missing |
| ₹100 Notes | Number | No | Default to 0 if missing |
| ID | UUID string | No | Ignored during import |

---

## Validation Rules

### Row is Valid If:
- Date is present and in valid DD MMM YYYY format
- Amount is a valid number
- Type is exactly "Credit" or "Debit" (case-sensitive)
- Description is present (can be empty string "")
- Denomination columns (if present) are non-negative numbers

### Row is Invalid If:
- Date is missing or invalid format
- Amount is missing or not a number
- Type is missing or not "Credit"/"Debit"
- Description is missing
- Denomination values are negative

---

## Import Flow

```
1. User clicks "Import" button
   ↓
2. File picker opens (accepts .xlsx, .csv)
   ↓
3. User selects file
   ↓
4. Parse file and validate all rows
   ↓
5. Show Pre-Import Summary Modal:
   ┌─────────────────────────────┐
   │  Import Summary            │
   ├─────────────────────────────┤
   │  Total rows: 50             │
   │  Valid rows: 45             │
   │  Invalid rows: 5            │
   │                             │
   │  Progress: [████░░] 50%    │
   │                             │
   │  [Cancel] [Import]         │
   └─────────────────────────────┘
   ↓
6. User clicks "Import"
   ↓
7. Import valid rows (append to existing)
   Show percentage progress: 10%, 20%, ... 100%
   ↓
8. Show Post-Import Summary:
   ┌─────────────────────────────┐
   │  Import Complete           │
   ├─────────────────────────────┤
   │  ✓ Imported 45 transactions│
   │  ✗ Skipped 5 invalid rows  │
   │                             │
   │  [Done]                    │
  └─────────────────────────────┘
   ↓
9. Transaction list refreshes
```

---

## UI Layout

```
┌─────────────────────────────────────┐
│  Modify Entries                     │
├─────────────────────────────────────┤
│  [Transaction List...]              │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [Export]           [Import]        │
│  (renamed from                       │
│   "Download as Excel")               │
└─────────────────────────────────────┘
```

### Button Styling (Mobile Optimized):
- Two buttons side by side or stacked (depending on viewport width)
- "Export" button: Same blue styling as current download button
- "Import" button: Green styling to indicate "incoming" action

---

## Pre-Import Summary Modal

```
┌─────────────────────────────────────┐
│  Import Summary                    │
├─────────────────────────────────────┤
│                                     │
│  File: transactions.xlsx           │
│                                     │
│  Total rows found: 50              │
│  Valid rows: 45 ✓                  │
│  Invalid rows: 5 ✗                 │
│                                     │
│  [Cancel]  [Import]                │
│                                     │
└─────────────────────────────────────┘
```

- Mobile-friendly: Full width on small screens
- Clean, minimal design
- Shows file name and validation counts

---

## Post-Import Summary Modal

```
┌─────────────────────────────────────┐
│  Import Complete                   │
├─────────────────────────────────────┤
│                                     │
│  ✓ Imported 45 transactions        │
│  ✗ Skipped 5 invalid rows          │
│                                     │
│  [Done]                            │
│                                     │
└─────────────────────────────────────┘
```

- Auto-dismiss after 3 seconds OR
- User clicks "Done" to dismiss

---

## Progress Indicator

During import, show a percentage progress:

```
┌─────────────────────────────────────┐
│  Importing...                      │
├─────────────────────────────────────┤
│                                     │
│  [██████████░░░░░░░░░] 50%         │
│                                     │
│  Processing transactions...         │
│                                     │
└─────────────────────────────────────┘
```

- Show percentage (0-100%)
- Visual progress bar
- Cannot be cancelled once started

---

## Data Transformation Rules

### Date Parsing
- Parse DD MMM YYYY format (e.g., "23 Jan 2026")
- Convert to internal format: YYYY-MM-DD (e.g., "2026-01-23")

### Type Mapping
- "Credit" → internal type: "add"
- "Debit" → internal type: "subtract"

### Amount Handling
- Keep amount as-is (positive or negative)
- Type column determines if it's credit or debit

### Denominations
- If column exists and has value → use it
- If column missing or empty → default to 0
- Validate: must be non-negative number

### ID Generation
- Generate new UUID for each imported transaction
- Ignore ID column if present in file

---

## Error Scenarios

| Scenario | Behavior |
|----------|----------|
| File not Excel or CSV | Show error: "Invalid file type. Please upload .xlsx or .csv" |
| Empty file | Show error: "File is empty" |
| All rows invalid | Show summary: "Valid: 0, Invalid: X. Nothing to import." Disable Import button |
| Parsing error (corrupt file) | Show error: "Could not read file. Please check the file format." |
| Date format invalid | Skip row, count as invalid |
| Type not "Credit"/"Debit" | Skip row, count as invalid |
| Missing required column | Show error: "Missing required column: [Column Name]" |

---

## Technical Implementation Notes

### Dependencies
- **xlsx** library (already used for export) - Use for both Excel and CSV parsing
- Use existing `transactions` store methods:
  - `transactions.addTransaction()` - For appending transactions

### File Reading
```javascript
// Excel file
const workbook = XLSX.read(fileData, { type: 'binary' });
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const jsonData = XLSX.utils.sheet_to_json(sheet);

// CSV file (using xlsx)
const workbook = XLSX.read(fileData, { type: 'binary' });
// Same parsing as Excel
```

### Date Parsing Helper
```javascript
function parseDate(dateStr) {
  // Parse "DD MMM YYYY" format
  // e.g., "23 Jan 2026" → "2026-01-23"
}
```

### Validation Helper
```javascript
function validateRow(row) {
  // Check required fields
  // Check date format
  // Check amount is number
  // Check type is "Credit" or "Debit"
  // Check denominations are non-negative
  return { isValid, errors }
}
```

---

## Mobile Optimization

- Modals take full width on screens < 400px
- Buttons stack vertically on very narrow screens
- Touch-friendly tap targets (min 44px height)
- Progress bar clearly visible
- Summary text kept brief and scannable

---

## Testing Checklist

- [ ] Import valid Excel file with all columns
- [ ] Import valid CSV file with all columns
- [ ] Import file with missing denomination columns
- [ ] Import file with some invalid rows
- [ ] Import file with all invalid rows
- [ ] Import empty file
- [ ] Import non-Excel/CSV file
- [ ] Import with invalid date format
- [ ] Import with invalid type values
- [ ] Import with negative denomination values
- [ ] Verify transactions are appended (not replaced)
- [ ] Verify progress percentage updates correctly
- [ ] Verify summary modals show correct counts
- [ ] Test on mobile viewport
- [ ] Test with large file (1000+ rows)

---

## Future Enhancements (Out of Scope)

- Batch undo for imports
- Import history/log
- Duplicate detection options
- Advanced column mapping UI
- Import template download
- Multiple file import at once