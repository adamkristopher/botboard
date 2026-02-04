/**
 * LogList Component
 * Scrollable list of log entries
 */

import LogEntry from './LogEntry';
import type { LogEntry as LogEntryType } from '@/lib/types/log';

interface LogListProps {
  entries: LogEntryType[];
  loading?: boolean;
  error?: string | null;
}

export default function LogList({ entries, loading, error }: LogListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          Loading logs...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-400">
        <div className="text-center">
          <div className="text-lg font-medium">Error loading logs</div>
          <div className="text-sm text-gray-500 mt-1">{error}</div>
        </div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <div className="text-lg">No log entries found</div>
          <div className="text-sm mt-1">Try selecting a different date or adjusting filters</div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-auto max-h-[calc(100vh-300px)]" role="list">
      {entries.map((entry, index) => (
        <LogEntry key={`${entry.timestamp}-${index}`} entry={entry} />
      ))}
    </div>
  );
}
