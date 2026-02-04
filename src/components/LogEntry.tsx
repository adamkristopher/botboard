/**
 * LogEntry Component
 * Displays a single log entry with level badge, timestamp, and message
 */

import type { LogEntry as LogEntryType } from '@/lib/types/log';

interface LogEntryProps {
  entry: LogEntryType;
}

export default function LogEntry({ entry }: LogEntryProps) {
  const isError = entry.level === 'error';

  // Format timestamp to show time only
  const formatTime = (timestamp: string): string => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return timestamp;
    }
  };

  return (
    <div
      className={`log-entry px-4 py-2 flex items-start gap-3 ${isError ? 'log-entry-error' : ''}`}
      role="listitem"
    >
      {/* Timestamp */}
      <span className="timestamp flex-shrink-0 w-20">
        {formatTime(entry.timestamp)}
      </span>

      {/* Level badge */}
      <span className={`log-level log-level-${entry.level} flex-shrink-0 w-16 text-center`}>
        {entry.level.toUpperCase()}
      </span>

      {/* Subsystem */}
      {entry.subsystem && (
        <span className="subsystem-tag flex-shrink-0">
          {entry.subsystem}
        </span>
      )}

      {/* Tool */}
      {entry.tool && (
        <span className="flex-shrink-0 text-xs px-2 py-0.5 rounded bg-blue-900/30 text-blue-400">
          {entry.tool}
        </span>
      )}

      {/* Message */}
      <span className="log-message flex-1 break-words">
        {entry.message}
      </span>

      {/* Duration */}
      {entry.duration !== undefined && (
        <span className="flex-shrink-0 text-xs text-gray-500">
          {entry.duration}ms
        </span>
      )}
    </div>
  );
}
