/**
 * Logs Service
 * Core business logic for log operations
 */

import * as fs from 'fs/promises';
import { parseLogFile, filterByLevel } from '@/lib/parsers/openclaw-log';
import { getGatewayLogPath, config } from '@/lib/config';
import type { LogEntry, LogLevel, LogStats, LogFilter } from '@/lib/types/log';

export interface LogsResult {
  entries: LogEntry[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  date: string;
}

/**
 * Fetch log entries with optional filtering
 */
export async function fetchLogs(filter: LogFilter): Promise<LogsResult> {
  const date = filter.date || new Date().toISOString().split('T')[0];
  const limit = filter.limit || 100;
  const offset = filter.offset || 0;

  const logPath = getGatewayLogPath(date);

  // Check if file exists
  await fs.access(logPath);

  // Read and parse log file
  const content = await fs.readFile(logPath, 'utf-8');
  let entries = parseLogFile(content);

  // Apply filters
  if (filter.level) {
    entries = filterByLevel(entries, filter.level);
  }

  // Apply pagination
  const total = entries.length;
  const paginatedEntries = entries.slice(offset, offset + limit);

  return {
    entries: paginatedEntries,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
    date,
  };
}

/**
 * Get list of available log dates
 */
export async function getAvailableDates(): Promise<string[]> {
  try {
    const files = await fs.readdir(config.gatewayLogsDir, { withFileTypes: true });

    return files
      .filter((file) => file.isFile() && file.name.match(/^openclaw-\d{4}-\d{2}-\d{2}\.log$/))
      .map((file) => {
        const match = file.name.match(/openclaw-(\d{4}-\d{2}-\d{2})\.log/);
        return match ? match[1] : null;
      })
      .filter((date): date is string => date !== null)
      .sort()
      .reverse();
  } catch {
    return [];
  }
}

/**
 * Calculate log statistics
 */
export async function calculateStats(date?: string): Promise<LogStats> {
  const targetDate = date || new Date().toISOString().split('T')[0];
  const logPath = getGatewayLogPath(targetDate);

  await fs.access(logPath);

  const content = await fs.readFile(logPath, 'utf-8');
  const entries = parseLogFile(content);

  const toolsUsed = entries
    .filter((e) => e.tool)
    .map((e) => e.tool as string);

  return {
    totalEntries: entries.length,
    errorCount: entries.filter((e) => e.level === 'error').length,
    warnCount: entries.filter((e) => e.level === 'warn').length,
    toolCalls: toolsUsed.length,
    uniqueTools: [...new Set(toolsUsed)],
    timeRange: {
      start: entries.length > 0 ? entries[0].timestamp : '',
      end: entries.length > 0 ? entries[entries.length - 1].timestamp : '',
    },
  };
}

/**
 * Check if a log file exists for a date
 */
export async function logFileExists(date: string): Promise<boolean> {
  try {
    await fs.access(getGatewayLogPath(date));
    return true;
  } catch {
    return false;
  }
}
