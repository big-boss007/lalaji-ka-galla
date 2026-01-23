# Import Data Feature Specification

## Overview
Add an "Import Data" feature to the Modify Entries screen that allows users to import transactions from Excel (.xlsx) or CSV files. This complements the existing "Download as Excel" export functionality.

## Current Export Format (for reference)
The existing download exports the following columns:
- **Date**: DD MMM YYYY format (e.g., "23 Jan 2026")
- **Description**: Text
- **Amount**: Signed number (positive for credits, negative for debits)
- **Type**: "Credit" or "Debit"
- **₹500 Notes**: Quantity (number)
- **₹200 Notes**: Quantity (number)
- **₹100 Notes**: Quantity (number)
- **ID**: UUID string

---

## Questions & Decisions Needed

### 1. File Format Support
**Question:** Which file formats should be supported for import?

**Options:**
- **Option A**: Excel (.xlsx) only - Consistent with export format, easier to enforce structure
- **Option B**: CSV only - Simpler, universal format, easier to debug
- **Option C**: Both Excel and CSV - Maximum flexibility, user choice

**Recommendation:** Option C - Support both formats to accommodate different user workflows.

---

### 2. Import Behavior: Append vs Replace
**Question:** When importing data, should it add to existing transactions or replace everything?

**Options:**
- **Option A**: Append only - New transactions are added to existing ones
- **Option B**: Replace all - Clears existing transactions and imports only the imported data
- **Option C**: User choice - Radio buttons to select "Append" or "Replace" before import

**Considerations:**
- Append is safer (no data loss)
- Replace is cleaner for bulk data migration
- User choice provides flexibility but adds UI complexity

---

### 3. Validation & Error Handling
**Question:** How should invalid or malformed rows be handled?

**Options:**
- **Option A**: Skip invalid rows silently - Import what's valid, ignore the rest
- **Option B**: Show summary of errors - Display count of skipped rows with reasons
- **Option C**: Fail entire import - If any row is invalid, abort the whole import
- **Option D**: Interactive review - Show invalid rows and let user fix/cancel

**Validation checks needed:**
- Required fields: Date, Amount, Type
- Valid date format
- Valid Type values ("Credit"/"Debit" or "add"/"subtract")
- Amount is a valid number
- Denomination counts are non-negative integers

---

### 4. Date Format Flexibility
**Question:** Which date formats should be accepted for import?

**Current export format:** DD MMM YYYY (e.g., "23 Jan 2026")

**Options:**
- **Option A**: Strict - Only accept DD MMM YYYY (matches export format)
- **Option B**: Flexible - Accept common formats:
  - DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD
  - DD MMM YYYY, MMM DD YYYY
  - ISO format (YYYY-MM-DD)
- **Option C**: Auto-detect - Try multiple formats, fail if none match

---

### 5. Column Mapping & Flexibility
**Question:** How strict should column name matching be?

**Options:**
- **Option A**: Exact match - Columns must be named exactly as exported
- **Option B**: Case-insensitive match - Ignore capitalization differences
- **Option C**: Flexible mapping - Accept variations:
  - "Date" / "date" / "Transaction Date"
  - "Description" / "desc" / "Narration"
  - "Amount" / "amt"
  - "Type" / "type" / "Credit/Debit"
  - Denomination columns: "₹500 Notes", "500 Notes", "Notes 500"

---

### 6. Duplicate Detection
**Question:** Should duplicate transactions be detected and handled?

**Options:**
- **Option A**: No duplicate checking - Import everything as-is
- **Option B**: ID-based matching - Skip rows with existing IDs
- **Option C**: Content-based matching - Skip if date, description, amount, and type match
- **Option D**: Ask user - Show duplicates and let user decide to import or skip

---

### 7. Confirmation Dialog
**Question:** Should users confirm before importing?

**Options:**
- **Option A**: No confirmation - Import immediately on file selection
- **Option B**: Simple confirmation - "Are you sure?" dialog
- **Option C**: Detailed preview - Show count of transactions to import, with option to cancel
- **Option D**: Full preview table - Display all transactions to be imported before confirming

---

### 8. Error Reporting Detail
**Question:** How detailed should error messages be?

**Options:**
- **Option A**: Simple - "Import failed" or "Imported X rows, Y skipped"
- **Option B**: Row-level - "Row 5: Invalid date format"
- **Option C**: Comprehensive - List all errors with row numbers and specific issues
- **Option D**: Downloadable error report - Generate a file with all error details

---

### 9. File Size Limits
**Question:** Should there be a limit on file size or number of transactions?

**Options:**
- **Option A**: No limit - Import whatever the file contains
- **Option B**: Soft limit - Show warning for files > 500 rows, but allow import
- **Option C**: Hard limit - Reject files exceeding X rows or Y MB

**Considerations:**
- localStorage has ~5-10MB limit depending on browser
- Large files could crash the browser
- Most users won't have thousands of transactions

---

### 10. Progress Indication
**Question:** Should progress be shown during import?

**Options:**
- **Option A**: No progress indicator - Just a spinner or "Importing..."
- **Option B**: Percentage progress - "Processing: 50%"
- **Option C**: Count progress - "Processed 100 of 200 rows"
- **Option D**: Live preview - Show transactions as they're imported

---

### 11. Denomination Handling
**Question:** How should denomination columns be handled?

**Current behavior:** Exported as separate columns (₹500 Notes, ₹200 Notes, ₹100 Notes)

**Options:**
- **Option A**: Required - All denomination columns must be present
- **Option B**: Optional - Missing denomination columns default to 0
- **Option C**: Auto-calculate - If amounts don't match denomination totals, show warning

---

### 12. Type Column Values
**Question:** What values should be accepted for the "Type" column?

**Current export:** "Credit" or "Debit"

**Internal values:** "add" or "subtract"

**Options:**
- **Option A**: Only "Credit"/"Debit" - Matches export format
- **Option B**: Only "add"/"subtract" - Matches internal format
- **Option C**: Both - Accept "Credit"/"Debit" AND "add"/"subtract"
- **Option D**: Flexible - Also accept "cr"/"dr", "+"/"-", "in"/"out"

---

## Proposed UI Layout

```
┌─────────────────────────────────────┐
│  Modify Entries                     │
├─────────────────────────────────────┤
│  [Transaction List...]              │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [Download as Excel]                │
│                                     │
│  [Import Data] ← NEW BUTTON         │
│  (Click to upload file)            │
└─────────────────────────────────────┘
```

## Proposed Import Flow

1. User clicks "Import Data" button
2. File picker opens (accept .xlsx, .csv)
3. User selects file
4. File is parsed and validated
5. [Confirmation dialog based on decision #7]
6. Transactions are imported
7. Success/error message shown
8. Transaction list refreshes

---

## Dependencies

- **xlsx library** (already used for export) - Can also be used for parsing Excel files
- **papaparse** (optional) - For robust CSV parsing if needed, or use xlsx for both

---

## Open Decisions

Please review the questions above and provide your preferences for each. Once decisions are made, I'll create the final specification and proceed with implementation.