/**
 * Input Validation Tests
 */

import {
  validateDate,
  validateLogLevel,
  validatePagination,
  validateEndpointPath,
} from '@/lib/validation';

describe('validation', () => {
  describe('validateDate', () => {
    it('accepts valid YYYY-MM-DD dates', () => {
      expect(validateDate('2026-02-01')).toBe('2026-02-01');
      expect(validateDate('2025-12-31')).toBe('2025-12-31');
      expect(validateDate('2026-01-15')).toBe('2026-01-15');
    });

    it('returns null for null input', () => {
      expect(validateDate(null)).toBeNull();
    });

    it('rejects path traversal attempts', () => {
      expect(validateDate('../../../etc/passwd')).toBeNull();
      expect(validateDate('2026-02-01/../../../etc')).toBeNull();
      expect(validateDate('..%2F..%2Fetc')).toBeNull();
    });

    it('rejects invalid date formats', () => {
      expect(validateDate('02-01-2026')).toBeNull();
      expect(validateDate('2026/02/01')).toBeNull();
      expect(validateDate('20260201')).toBeNull();
      expect(validateDate('2026-2-1')).toBeNull();
      expect(validateDate('2026-02-01T00:00:00Z')).toBeNull();
    });

    it('rejects invalid calendar dates', () => {
      expect(validateDate('2026-02-30')).toBeNull();
      expect(validateDate('2026-13-01')).toBeNull();
      expect(validateDate('2026-00-01')).toBeNull();
      expect(validateDate('2026-02-00')).toBeNull();
    });

    it('rejects strings with special characters', () => {
      expect(validateDate('2026-02-01; rm -rf')).toBeNull();
      expect(validateDate('2026-02-01\n2026-02-02')).toBeNull();
    });
  });

  describe('validateLogLevel', () => {
    it('accepts valid log levels', () => {
      expect(validateLogLevel('debug')).toBe('debug');
      expect(validateLogLevel('info')).toBe('info');
      expect(validateLogLevel('warn')).toBe('warn');
      expect(validateLogLevel('error')).toBe('error');
      expect(validateLogLevel('trace')).toBe('trace');
    });

    it('returns undefined for null input', () => {
      expect(validateLogLevel(null)).toBeUndefined();
    });

    it('returns undefined for invalid levels', () => {
      expect(validateLogLevel('invalid')).toBeUndefined();
      expect(validateLogLevel('DEBUG')).toBeUndefined();
      expect(validateLogLevel('Info')).toBeUndefined();
      expect(validateLogLevel('')).toBeUndefined();
    });
  });

  describe('validatePagination', () => {
    it('returns defaults for null inputs', () => {
      const result = validatePagination(null, null);
      expect(result.limit).toBe(100);
      expect(result.offset).toBe(0);
    });

    it('parses valid limit and offset', () => {
      const result = validatePagination('50', '10');
      expect(result.limit).toBe(50);
      expect(result.offset).toBe(10);
    });

    it('clamps limit to maxLimit', () => {
      const result = validatePagination('1000', '0');
      expect(result.limit).toBe(500);
    });

    it('clamps limit to custom maxLimit', () => {
      const result = validatePagination('200', '0', 100);
      expect(result.limit).toBe(100);
    });

    it('ensures minimum limit of 1', () => {
      const result = validatePagination('0', '0');
      expect(result.limit).toBe(1);
    });

    it('prevents negative limit', () => {
      const result = validatePagination('-10', '0');
      expect(result.limit).toBe(1);
    });

    it('prevents negative offset', () => {
      const result = validatePagination('100', '-50');
      expect(result.offset).toBe(0);
    });

    it('handles non-numeric inputs', () => {
      const result = validatePagination('abc', 'xyz');
      expect(result.limit).toBe(100);
      expect(result.offset).toBe(0);
    });
  });

  describe('validateEndpointPath', () => {
    it('accepts valid path segments', () => {
      expect(validateEndpointPath(['cc-drive', 'hourly-20260201'])).toEqual([
        'cc-drive',
        'hourly-20260201',
      ]);
      expect(validateEndpointPath(['mags-ram', 'index'])).toEqual([
        'mags-ram',
        'index',
      ]);
      expect(validateEndpointPath(['test_endpoint'])).toEqual(['test_endpoint']);
    });

    it('returns null for empty array', () => {
      expect(validateEndpointPath([])).toBeNull();
    });

    it('returns null for null/undefined input', () => {
      expect(validateEndpointPath(null as unknown as string[])).toBeNull();
      expect(validateEndpointPath(undefined as unknown as string[])).toBeNull();
    });

    it('rejects path traversal attempts', () => {
      expect(validateEndpointPath(['..', 'etc', 'passwd'])).toBeNull();
      expect(validateEndpointPath(['valid', '..', 'invalid'])).toBeNull();
      expect(validateEndpointPath(['.'])).toBeNull();
      expect(validateEndpointPath(['cc-drive', '..'])).toBeNull();
    });

    it('rejects empty segments', () => {
      expect(validateEndpointPath(['valid', '', 'path'])).toBeNull();
      expect(validateEndpointPath([''])).toBeNull();
    });

    it('rejects paths with special characters', () => {
      expect(validateEndpointPath(['path/with/slashes'])).toBeNull();
      expect(validateEndpointPath(['path;injection'])).toBeNull();
      expect(validateEndpointPath(['path&command'])).toBeNull();
      expect(validateEndpointPath(['path|pipe'])).toBeNull();
      expect(validateEndpointPath(['path$(cmd)'])).toBeNull();
    });

    it('allows alphanumeric, hyphens, and underscores', () => {
      expect(validateEndpointPath(['abc-123_DEF'])).toEqual(['abc-123_DEF']);
      expect(validateEndpointPath(['a', 'b-c', 'd_e', 'f123'])).toEqual([
        'a',
        'b-c',
        'd_e',
        'f123',
      ]);
    });
  });
});
