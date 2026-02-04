'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { LogList, LogFilters } from '@/components';
import type { LogEntry, LogLevel } from '@/lib/types/log';

interface LogsResponse {
  entries: LogEntry[];
  pagination: { total: number; limit: number; offset: number; hasMore: boolean };
  date: string;
}

interface DatesResponse {
  dates: string[];
}

const PAGE_SIZE = 100;

function LogsContent() {
  const searchParams = useSearchParams();
  const initialLevel = searchParams.get('level') as LogLevel | null;
  const initialSearch = searchParams.get('search') || '';

  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ offset: 0, total: 0, hasMore: false });

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<LogLevel | ''>(initialLevel || '');
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const fetchDates = useCallback(async () => {
    const response = await fetch('/api/logs/dates');
    const data: DatesResponse = await response.json();
    setAvailableDates(data.dates);
    if (data.dates.length > 0 && !selectedDate) {
      setSelectedDate(data.dates[0]);
    }
  }, [selectedDate]);

  const fetchLogs = useCallback(async (offset = 0) => {
    if (!selectedDate) return;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        date: selectedDate,
        limit: String(PAGE_SIZE),
        offset: String(offset),
      });
      if (selectedLevel) params.set('level', selectedLevel);

      const response = await fetch(`/api/logs?${params}`);
      if (!response.ok) throw new Error('Failed to fetch logs');

      const data: LogsResponse = await response.json();
      let filteredEntries = data.entries;

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filteredEntries = filteredEntries.filter(
          (entry) =>
            entry.message.toLowerCase().includes(term) ||
            entry.subsystem?.toLowerCase().includes(term) ||
            entry.tool?.toLowerCase().includes(term)
        );
      }

      setEntries(filteredEntries);
      setPagination({
        offset: data.pagination.offset,
        total: data.pagination.total,
        hasMore: data.pagination.hasMore,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedLevel, searchTerm]);

  useEffect(() => { fetchDates(); }, [fetchDates]);
  useEffect(() => {
    if (selectedDate) {
      setPagination(p => ({ ...p, offset: 0 }));
      fetchLogs(0);
    }
  }, [selectedDate, selectedLevel, searchTerm, fetchLogs]);

  const handlePrevious = () => {
    const newOffset = Math.max(0, pagination.offset - PAGE_SIZE);
    fetchLogs(newOffset);
  };

  const handleNext = () => {
    const newOffset = pagination.offset + PAGE_SIZE;
    fetchLogs(newOffset);
  };

  return (
    <>
      <LogFilters
        date={selectedDate}
        level={selectedLevel}
        search={searchTerm}
        availableDates={availableDates}
        onDateChange={setSelectedDate}
        onLevelChange={setSelectedLevel}
        onSearchChange={setSearchTerm}
      />

      <main className="flex-1 overflow-hidden">
        <LogList entries={entries} loading={loading} error={error} />
      </main>

      <footer className="bg-[var(--bg-secondary)] border-t border-[var(--border)] px-6 py-2">
        <div className="flex items-center justify-between">
          <div className="text-xs text-[var(--text-muted)]">
            Showing {pagination.offset + 1}-{Math.min(pagination.offset + entries.length, pagination.total)} of {pagination.total} entries
            {selectedLevel && ` (${selectedLevel} only)`}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevious}
              disabled={pagination.offset === 0 || loading}
              className="px-3 py-1 text-xs rounded"
              style={{
                background: pagination.offset === 0 ? 'var(--bg-tertiary)' : 'var(--teal)',
                color: pagination.offset === 0 ? 'var(--text-muted)' : 'var(--text-light)',
                cursor: pagination.offset === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={!pagination.hasMore || loading}
              className="px-3 py-1 text-xs rounded"
              style={{
                background: !pagination.hasMore ? 'var(--bg-tertiary)' : 'var(--teal)',
                color: !pagination.hasMore ? 'var(--text-muted)' : 'var(--text-light)',
                cursor: !pagination.hasMore ? 'not-allowed' : 'pointer',
              }}
            >
              Next
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

export default function LogsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[var(--bg-secondary)] border-b border-[var(--border)] px-6 py-4">
        <div className="page-header">
          <Link href="/" className="back-link">← Back</Link>
          <h1 className="text-xl font-semibold">Logs</h1>
        </div>
      </header>

      <Suspense fallback={<div className="p-6 text-[var(--text-muted)]">Loading...</div>}>
        <LogsContent />
      </Suspense>
    </div>
  );
}
