/**
 * OpenClaw Log Parser Tests
 * TDD: Write tests first, then implement
 */

import { parseLogEntry, parseLogFile, filterByLevel, filterByTimeRange } from '@/lib/parsers/openclaw-log';
import type { LogEntry } from '@/lib/types/log';

describe('OpenClawLogParser', () => {
  describe('parseLogEntry', () => {
    it('should parse a valid JSONL log entry', () => {
      const line = '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Tool executed","tool":"bash"}';
      const entry = parseLogEntry(line);

      expect(entry.level).toBe('info');
      expect(entry.tool).toBe('bash');
      expect(entry.message).toBe('Tool executed');
      expect(entry.timestamp).toBe('2026-02-01T10:00:00Z');
    });

    it('should handle malformed JSON gracefully', () => {
      const entry = parseLogEntry('not json');
      expect(entry.error).toBeDefined();
      expect(entry.level).toBe('error');
    });

    it('should handle empty lines', () => {
      const entry = parseLogEntry('');
      expect(entry.error).toBeDefined();
    });

    it('should preserve all metadata fields', () => {
      const line = '{"timestamp":"2026-02-01T10:00:00Z","level":"debug","message":"Test","subsystem":"gateway","duration":150,"metadata":{"requestId":"abc123"}}';
      const entry = parseLogEntry(line);

      expect(entry.subsystem).toBe('gateway');
      expect(entry.duration).toBe(150);
      expect(entry.metadata).toEqual({ requestId: 'abc123' });
    });
  });

  describe('parseLogFile', () => {
    it('should parse multiple lines from file content', () => {
      const content = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Line 1"}',
        '{"timestamp":"2026-02-01T10:00:01Z","level":"warn","message":"Line 2"}',
        '{"timestamp":"2026-02-01T10:00:02Z","level":"error","message":"Line 3"}',
      ].join('\n');

      const entries = parseLogFile(content);
      expect(entries).toHaveLength(3);
      expect(entries[0].message).toBe('Line 1');
      expect(entries[2].level).toBe('error');
    });

    it('should skip empty lines', () => {
      const content = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Line 1"}',
        '',
        '{"timestamp":"2026-02-01T10:00:02Z","level":"info","message":"Line 2"}',
      ].join('\n');

      const entries = parseLogFile(content);
      expect(entries).toHaveLength(2);
    });

    it('should handle empty content', () => {
      const entries = parseLogFile('');
      expect(entries).toHaveLength(0);
    });
  });

  describe('filterByLevel', () => {
    const entries: LogEntry[] = [
      { timestamp: '2026-02-01T10:00:00Z', level: 'info', message: 'Info message' },
      { timestamp: '2026-02-01T10:00:01Z', level: 'warn', message: 'Warning message' },
      { timestamp: '2026-02-01T10:00:02Z', level: 'error', message: 'Error message' },
      { timestamp: '2026-02-01T10:00:03Z', level: 'debug', message: 'Debug message' },
    ];

    it('should filter entries by single level', () => {
      const filtered = filterByLevel(entries, 'error');
      expect(filtered).toHaveLength(1);
      expect(filtered[0].message).toBe('Error message');
    });

    it('should return all entries if level is undefined', () => {
      const filtered = filterByLevel(entries, undefined);
      expect(filtered).toHaveLength(4);
    });

    it('should return empty array if no matches', () => {
      const filtered = filterByLevel(entries, 'trace');
      expect(filtered).toHaveLength(0);
    });
  });

  describe('filterByTimeRange', () => {
    const entries: LogEntry[] = [
      { timestamp: '2026-02-01T10:00:00Z', level: 'info', message: 'Early' },
      { timestamp: '2026-02-01T12:00:00Z', level: 'info', message: 'Middle' },
      { timestamp: '2026-02-01T14:00:00Z', level: 'info', message: 'Late' },
    ];

    it('should filter entries within time range', () => {
      const start = new Date('2026-02-01T11:00:00Z');
      const end = new Date('2026-02-01T13:00:00Z');
      const filtered = filterByTimeRange(entries, start, end);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].message).toBe('Middle');
    });

    it('should include entries at exact boundaries', () => {
      const start = new Date('2026-02-01T10:00:00Z');
      const end = new Date('2026-02-01T12:00:00Z');
      const filtered = filterByTimeRange(entries, start, end);

      expect(filtered).toHaveLength(2);
    });

    it('should return all entries if no range provided', () => {
      const filtered = filterByTimeRange(entries, undefined, undefined);
      expect(filtered).toHaveLength(3);
    });
  });
});
