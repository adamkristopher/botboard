/**
 * LogFilters Component
 * Date picker, level dropdown, and search input
 */

'use client';

import type { LogLevel } from '@/lib/types/log';

interface LogFiltersProps {
  date: string;
  level: LogLevel | '';
  search: string;
  availableDates: string[];
  onDateChange: (date: string) => void;
  onLevelChange: (level: LogLevel | '') => void;
  onSearchChange: (search: string) => void;
}

const LOG_LEVELS: Array<{ value: LogLevel | ''; label: string }> = [
  { value: '', label: 'All Levels' },
  { value: 'error', label: 'Error' },
  { value: 'warn', label: 'Warning' },
  { value: 'info', label: 'Info' },
  { value: 'debug', label: 'Debug' },
  { value: 'trace', label: 'Trace' },
];

export default function LogFilters({
  date,
  level,
  search,
  availableDates,
  onDateChange,
  onLevelChange,
  onSearchChange,
}: LogFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
      {/* Date selector */}
      <div className="flex items-center gap-2">
        <label htmlFor="date-select" className="text-sm text-gray-400">
          Date:
        </label>
        <select
          id="date-select"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="filter-input"
        >
          {availableDates.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Level selector */}
      <div className="flex items-center gap-2">
        <label htmlFor="level-select" className="text-sm text-gray-400">
          Level:
        </label>
        <select
          id="level-select"
          value={level}
          onChange={(e) => onLevelChange(e.target.value as LogLevel | '')}
          className="filter-input"
        >
          {LOG_LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      {/* Search input */}
      <div className="flex-1 min-w-[200px]">
        <input
          type="text"
          placeholder="Search logs..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="filter-input w-full"
        />
      </div>
    </div>
  );
}
