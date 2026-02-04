/**
 * OpenClaw Log Parser
 * Parses JSONL format log files from OpenClaw gateway and session transcripts
 */

import type { LogEntry, LogLevel } from '@/lib/types/log';

/**
 * Parse a single JSONL log entry
 */
export function parseLogEntry(line: string): LogEntry {
  if (!line || line.trim() === '') {
    return {
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Empty log line',
      error: 'Empty or whitespace-only input',
    };
  }

  try {
    const parsed = JSON.parse(line);
    return {
      timestamp: parsed.timestamp || new Date().toISOString(),
      level: validateLevel(parsed.level) || 'info',
      message: parsed.message || '',
      subsystem: parsed.subsystem,
      tool: parsed.tool,
      duration: parsed.duration,
      metadata: parsed.metadata,
    };
  } catch {
    return {
      timestamp: new Date().toISOString(),
      level: 'error',
      message: line,
      error: 'Failed to parse JSON',
    };
  }
}

/**
 * Parse a complete log file (JSONL format, one entry per line)
 */
export function parseLogFile(content: string): LogEntry[] {
  if (!content || content.trim() === '') {
    return [];
  }

  return content
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map(parseLogEntry);
}

/**
 * Filter log entries by level
 */
export function filterByLevel(entries: LogEntry[], level: LogLevel | undefined): LogEntry[] {
  if (!level) {
    return entries;
  }
  return entries.filter((entry) => entry.level === level);
}

/**
 * Filter log entries by time range
 */
export function filterByTimeRange(
  entries: LogEntry[],
  start: Date | undefined,
  end: Date | undefined
): LogEntry[] {
  if (!start && !end) {
    return entries;
  }

  return entries.filter((entry) => {
    const entryTime = new Date(entry.timestamp);
    if (start && entryTime < start) return false;
    if (end && entryTime > end) return false;
    return true;
  });
}

/**
 * Validate and normalize log level
 */
function validateLevel(level: string): LogLevel | undefined {
  const validLevels: LogLevel[] = ['debug', 'info', 'warn', 'error', 'trace'];
  return validLevels.includes(level as LogLevel) ? (level as LogLevel) : undefined;
}
