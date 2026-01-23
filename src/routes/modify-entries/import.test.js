import { describe, it, expect } from 'vitest';

// Extract the import utility functions for testing
// These functions are from modify-entries/+page.svelte

function isValidDateFormat(dateStr) {
  // Check if date matches DD MMM YYYY format (e.g., "23 Jan 2026")
  const regex = /^\d{1,2}\s[A-Za-z]{3}\s\d{4}$/;
  if (!regex.test(dateStr)) return false;

  const parts = dateStr.split(' ');
  const day = parseInt(parts[0], 10);
  const monthStr = parts[1];
  const year = parseInt(parts[2], 10);

  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > 2100) return false;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIndex = months.indexOf(monthStr);
  if (monthIndex === -1) return false;

  return true;
}

function parseDate(dateStr) {
  // Parse "DD MMM YYYY" format to "YYYY-MM-DD"
  const parts = dateStr.split(' ');
  const day = parts[0].padStart(2, '0');
  const monthStr = parts[1];
  const year = parts[2];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIndex = months.indexOf(monthStr);
  const month = String(monthIndex + 1).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function validateRow(row) {
  const errors = [];

  // Check required columns
  if (!row.Date) {
    errors.push('Missing Date');
  } else if (!isValidDateFormat(row.Date)) {
    errors.push('Invalid Date format');
  }

  if (row.Amount === undefined || row.Amount === null || row.Amount === '') {
    errors.push('Missing Amount');
  } else if (isNaN(Number(row.Amount))) {
    errors.push('Invalid Amount');
  }

  if (!row.Type) {
    errors.push('Missing Type');
  } else if (row.Type !== 'Credit' && row.Type !== 'Debit') {
    errors.push('Invalid Type (must be Credit or Debit)');
  }

  if (row.Description === undefined || row.Description === null) {
    errors.push('Missing Description');
  }

  // Validate denominations if present
  if (row['₹500 Notes'] !== undefined && (isNaN(Number(row['₹500 Notes'])) || Number(row['₹500 Notes']) < 0)) {
    errors.push('Invalid ₹500 Notes');
  }
  if (row['₹200 Notes'] !== undefined && (isNaN(Number(row['₹200 Notes'])) || Number(row['₹200 Notes']) < 0)) {
    errors.push('Invalid ₹200 Notes');
  }
  if (row['₹100 Notes'] !== undefined && (isNaN(Number(row['₹100 Notes'])) || Number(row['₹100 Notes']) < 0)) {
    errors.push('Invalid ₹100 Notes');
  }

  return { isValid: errors.length === 0, errors };
}

function prepareRowForImport(row) {
  return {
    date: parseDate(row.Date),
    description: row.Description || '',
    amount: Math.abs(Number(row.Amount)), // FIX: Use absolute value to avoid double minus signs
    type: row.Type === 'Credit' ? 'add' : 'subtract',
    denom500: row['₹500 Notes'] ? Number(row['₹500 Notes']) : 0,
    denom200: row['₹200 Notes'] ? Number(row['₹200 Notes']) : 0,
    denom100: row['₹100 Notes'] ? Number(row['₹100 Notes']) : 0
  };
}

describe('Import Data - Date Validation', () => {
  it('should accept valid date format DD MMM YYYY', () => {
    expect(isValidDateFormat('23 Jan 2026')).toBe(true);
    expect(isValidDateFormat('01 Feb 2025')).toBe(true);
    expect(isValidDateFormat('31 Dec 2024')).toBe(true);
  });

  it('should reject invalid date formats', () => {
    expect(isValidDateFormat('2026-01-23')).toBe(false);
    expect(isValidDateFormat('23/01/2026')).toBe(false);
    expect(isValidDateFormat('January 23 2026')).toBe(false);
    expect(isValidDateFormat('23-01-2026')).toBe(false);
    expect(isValidDateFormat('')).toBe(false);
  });

  it('should reject invalid month abbreviations', () => {
    expect(isValidDateFormat('23 Abc 2026')).toBe(false);
    expect(isValidDateFormat('23 Janaury 2026')).toBe(false);
  });

  it('should reject invalid day values', () => {
    expect(isValidDateFormat('00 Jan 2026')).toBe(false);
    expect(isValidDateFormat('32 Jan 2026')).toBe(false);
  });

  it('should reject invalid year values', () => {
    expect(isValidDateFormat('23 Jan 1899')).toBe(false);
    expect(isValidDateFormat('23 Jan 2101')).toBe(false);
  });
});

describe('Import Data - Date Parsing', () => {
  it('should parse DD MMM YYYY to YYYY-MM-DD format', () => {
    expect(parseDate('23 Jan 2026')).toBe('2026-01-23');
    expect(parseDate('01 Feb 2025')).toBe('2025-02-01');
    expect(parseDate('31 Dec 2024')).toBe('2024-12-31');
  });

  it('should pad single digit day and month with zeros', () => {
    expect(parseDate('5 Jan 2026')).toBe('2026-01-05');
    expect(parseDate('1 Feb 2025')).toBe('2025-02-01');
  });
});

describe('Import Data - Row Validation', () => {
  it('should validate a complete valid credit row', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Salary',
      Amount: 50000,
      Type: 'Credit',
      '₹500 Notes': 100
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should validate a complete valid debit row', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Groceries',
      Amount: -2500,
      Type: 'Debit',
      '₹200 Notes': 10
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject row with missing Date', () => {
    const row = {
      Description: 'Test',
      Amount: 100,
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Missing Date');
  });

  it('should reject row with invalid Date format', () => {
    const row = {
      Date: '2026-01-23',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Invalid Date format');
  });

  it('should reject row with missing Amount', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Missing Amount');
  });

  it('should reject row with invalid Amount', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 'abc',
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Invalid Amount');
  });

  it('should reject row with missing Type', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Missing Type');
  });

  it('should reject row with invalid Type', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'credit' // lowercase
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Invalid Type (must be Credit or Debit)');
  });

  it('should reject row with missing Description', () => {
    const row = {
      Date: '23 Jan 2026',
      Amount: 100,
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Missing Description');
  });

  it('should accept empty Description string', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: '',
      Amount: 100,
      Type: 'Credit'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(true);
  });

  it('should reject row with negative denomination', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit',
      '₹500 Notes': -5
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Invalid ₹500 Notes');
  });

  it('should reject row with invalid denomination', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit',
      '₹200 Notes': 'abc'
    };
    const result = validateRow(row);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Invalid ₹200 Notes');
  });
});

describe('Import Data - Row Preparation', () => {
  it('should prepare a valid credit row correctly', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Salary',
      Amount: 50000,
      Type: 'Credit',
      '₹500 Notes': 100
    };
    const result = prepareRowForImport(row);
    expect(result).toEqual({
      date: '2026-01-23',
      description: 'Salary',
      amount: 50000,
      type: 'add',
      denom500: 100,
      denom200: 0,
      denom100: 0
    });
  });

  it('should prepare a valid debit row with negative amount correctly', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Groceries',
      Amount: -2500,
      Type: 'Debit',
      '₹200 Notes': 10
    };
    const result = prepareRowForImport(row);
    expect(result).toEqual({
      date: '2026-01-23',
      description: 'Groceries',
      amount: 2500, // Should be positive (absolute value)
      type: 'subtract',
      denom500: 0,
      denom200: 10,
      denom100: 0
    });
  });

  it('should convert negative amounts to positive (FIX for double minus sign)', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: -100,
      Type: 'Debit'
    };
    const result = prepareRowForImport(row);
    expect(result.amount).toBeGreaterThan(0);
    expect(result.amount).toBe(100);
    expect(result.type).toBe('subtract');
  });

  it('should keep positive amounts as positive', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit'
    };
    const result = prepareRowForImport(row);
    expect(result.amount).toBe(100);
    expect(result.type).toBe('add');
  });

  it('should handle zero amount', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 0,
      Type: 'Credit'
    };
    const result = prepareRowForImport(row);
    expect(result.amount).toBe(0);
  });

  it('should handle missing denomination columns (default to 0)', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit'
    };
    const result = prepareRowForImport(row);
    expect(result.denom500).toBe(0);
    expect(result.denom200).toBe(0);
    expect(result.denom100).toBe(0);
  });

  it('should map Type "Credit" to "add"', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Credit'
    };
    const result = prepareRowForImport(row);
    expect(result.type).toBe('add');
  });

  it('should map Type "Debit" to "subtract"', () => {
    const row = {
      Date: '23 Jan 2026',
      Description: 'Test',
      Amount: 100,
      Type: 'Debit'
    };
    const result = prepareRowForImport(row);
    expect(result.type).toBe('subtract');
  });
});

describe('Import Data - Regression Tests', () => {
  it('should NOT produce double minus signs for debits (regression test)', () => {
    // This test verifies the fix for the double minus sign issue
    // When exporting, debits have negative amounts (e.g., -100)
    // When importing, we should convert to positive and set type to 'subtract'
    // This prevents the UI from showing "--₹100"

    const debitRowFromExport = {
      Date: '23 Jan 2026',
      Description: 'Expense',
      Amount: -500, // Negative as exported
      Type: 'Debit'
    };

    const prepared = prepareRowForImport(debitRowFromExport);

    // Amount should be positive
    expect(prepared.amount).toBe(500);
    expect(prepared.amount).toBeGreaterThan(0);

    // Type should be 'subtract'
    expect(prepared.type).toBe('subtract');
  });

  it('should handle realistic export-import cycle for credits', () => {
    const creditRow = {
      Date: '15 Mar 2025',
      Description: 'Freelance Payment',
      Amount: 15000,
      Type: 'Credit',
      '₹500 Notes': 30
    };

    const prepared = prepareRowForImport(creditRow);

    expect(prepared.date).toBe('2025-03-15');
    expect(prepared.description).toBe('Freelance Payment');
    expect(prepared.amount).toBe(15000);
    expect(prepared.type).toBe('add');
    expect(prepared.denom500).toBe(30);
  });

  it('should handle realistic export-import cycle for debits', () => {
    const debitRow = {
      Date: '15 Mar 2025',
      Description: 'Rent',
      Amount: -8000,
      Type: 'Debit',
      '₹500 Notes': 16
    };

    const prepared = prepareRowForImport(debitRow);

    expect(prepared.date).toBe('2025-03-15');
    expect(prepared.description).toBe('Rent');
    expect(prepared.amount).toBe(8000); // Positive!
    expect(prepared.type).toBe('subtract');
    expect(prepared.denom500).toBe(16);
  });
});