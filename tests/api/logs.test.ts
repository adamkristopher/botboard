/**
 * Logs Service Tests
 * TDD: Test the service layer which handles log operations
 */

import { fetchLogs, getAvailableDates, calculateStats, logFileExists } from '@/lib/services/logs';
import * as fs from 'fs/promises';
import { Dirent } from 'fs';

// Mock fs module
jest.mock('fs/promises');
const mockFs = fs as jest.Mocked<typeof fs>;

// Helper to create mock Dirent
function createMockDirent(name: string, isFile: boolean): Dirent {
  return {
    name,
    isFile: () => isFile,
    isDirectory: () => !isFile,
    isBlockDevice: () => false,
    isCharacterDevice: () => false,
    isSymbolicLink: () => false,
    isFIFO: () => false,
    isSocket: () => false,
    path: '',
    parentPath: '',
  };
}

describe('Logs Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchLogs', () => {
    it('should return parsed log entries', async () => {
      const mockContent = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Test message 1"}',
        '{"timestamp":"2026-02-01T10:00:01Z","level":"warn","message":"Test message 2"}',
      ].join('\n');

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const result = await fetchLogs({ date: '2026-02-01' });

      expect(result.entries).toBeInstanceOf(Array);
      expect(result.entries).toHaveLength(2);
      expect(result.date).toBe('2026-02-01');
    });

    it('should filter by level when provided', async () => {
      const mockContent = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Info"}',
        '{"timestamp":"2026-02-01T10:00:01Z","level":"error","message":"Error"}',
        '{"timestamp":"2026-02-01T10:00:02Z","level":"info","message":"Info 2"}',
      ].join('\n');

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const result = await fetchLogs({ date: '2026-02-01', level: 'error' });

      expect(result.entries).toHaveLength(1);
      expect(result.entries[0].level).toBe('error');
    });

    it('should apply limit and offset', async () => {
      const mockContent = Array.from({ length: 10 }, (_, i) =>
        `{"timestamp":"2026-02-01T10:00:0${i}Z","level":"info","message":"Message ${i}"}`
      ).join('\n');

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const result = await fetchLogs({ date: '2026-02-01', limit: 3, offset: 2 });

      expect(result.entries).toHaveLength(3);
      expect(result.entries[0].message).toBe('Message 2');
      expect(result.pagination.total).toBe(10);
      expect(result.pagination.hasMore).toBe(true);
    });

    it('should throw when log file not found', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));

      await expect(fetchLogs({ date: '2026-02-01' })).rejects.toThrow();
    });

    it('should use today date when not provided', async () => {
      const mockContent = '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Today"}';
      const today = new Date().toISOString().split('T')[0];

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const result = await fetchLogs({});

      expect(result.entries).toHaveLength(1);
      expect(result.date).toBe(today);
    });
  });

  describe('getAvailableDates', () => {
    it('should return list of available log dates', async () => {
      mockFs.readdir.mockResolvedValue([
        createMockDirent('openclaw-2026-01-30.log', true),
        createMockDirent('openclaw-2026-01-31.log', true),
        createMockDirent('openclaw-2026-02-01.log', true),
        createMockDirent('other-file.txt', true),
      ]);

      const dates = await getAvailableDates();

      expect(dates).toContain('2026-02-01');
      expect(dates).toContain('2026-01-31');
      expect(dates).toContain('2026-01-30');
      expect(dates).not.toContain('other-file.txt');
    });

    it('should return dates in reverse chronological order', async () => {
      mockFs.readdir.mockResolvedValue([
        createMockDirent('openclaw-2026-01-15.log', true),
        createMockDirent('openclaw-2026-02-01.log', true),
        createMockDirent('openclaw-2026-01-20.log', true),
      ]);

      const dates = await getAvailableDates();

      expect(dates[0]).toBe('2026-02-01');
      expect(dates[1]).toBe('2026-01-20');
      expect(dates[2]).toBe('2026-01-15');
    });

    it('should return empty array when no logs exist', async () => {
      mockFs.readdir.mockRejectedValue(new Error('Directory not found'));

      const dates = await getAvailableDates();

      expect(dates).toEqual([]);
    });
  });

  describe('calculateStats', () => {
    it('should return log statistics', async () => {
      const mockContent = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"Start","tool":"bash"}',
        '{"timestamp":"2026-02-01T10:00:01Z","level":"error","message":"Failed"}',
        '{"timestamp":"2026-02-01T10:00:02Z","level":"warn","message":"Warning"}',
        '{"timestamp":"2026-02-01T10:00:03Z","level":"info","message":"Tool","tool":"read"}',
        '{"timestamp":"2026-02-01T10:00:04Z","level":"info","message":"Done","tool":"bash"}',
      ].join('\n');

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const stats = await calculateStats('2026-02-01');

      expect(stats.totalEntries).toBe(5);
      expect(stats.errorCount).toBe(1);
      expect(stats.warnCount).toBe(1);
      expect(stats.toolCalls).toBe(3);
      expect(stats.uniqueTools).toContain('bash');
      expect(stats.uniqueTools).toContain('read');
    });

    it('should calculate time range correctly', async () => {
      const mockContent = [
        '{"timestamp":"2026-02-01T10:00:00Z","level":"info","message":"First"}',
        '{"timestamp":"2026-02-01T14:30:00Z","level":"info","message":"Last"}',
      ].join('\n');

      mockFs.readFile.mockResolvedValue(mockContent);
      mockFs.access.mockResolvedValue(undefined);

      const stats = await calculateStats('2026-02-01');

      expect(stats.timeRange.start).toBe('2026-02-01T10:00:00Z');
      expect(stats.timeRange.end).toBe('2026-02-01T14:30:00Z');
    });
  });

  describe('logFileExists', () => {
    it('should return true when file exists', async () => {
      mockFs.access.mockResolvedValue(undefined);

      const exists = await logFileExists('2026-02-01');

      expect(exists).toBe(true);
    });

    it('should return false when file does not exist', async () => {
      mockFs.access.mockRejectedValue(new Error('Not found'));

      const exists = await logFileExists('2026-02-01');

      expect(exists).toBe(false);
    });
  });
});
