'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { LogEntry } from '@/lib/types/log';

interface LogsResponse {
  entries: LogEntry[];
}

export default function ToolsPage() {
  const [toolCounts, setToolCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    fetch(`/api/logs?date=${today}&limit=1000`)
      .then(res => res.json())
      .then((data: LogsResponse) => {
        const counts = data.entries.reduce((acc, entry) => {
          if (entry.tool) {
            acc[entry.tool] = (acc[entry.tool] || 0) + 1;
          }
          return acc;
        }, {} as Record<string, number>);
        setToolCounts(counts);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const sortedTools = Object.entries(toolCounts).sort(([, a], [, b]) => b - a);

  return (
    <div className="min-h-screen p-6">
      <header className="mb-8">
        <div className="page-header mb-2">
          <Link href="/" className="back-link">← Back</Link>
          <h1 className="text-xl font-semibold">Tools</h1>
        </div>
        <p className="text-sm text-[var(--text-muted)]">Tool usage breakdown for today</p>
      </header>

      {loading ? (
        <div className="text-[var(--text-muted)]">Loading...</div>
      ) : sortedTools.length === 0 ? (
        <div className="text-[var(--text-muted)]">No tool usage found</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedTools.map(([tool, count]) => (
            <Link
              key={tool}
              href={`/logs?search=${tool}`}
              className="widget-card"
            >
              <div className="font-medium mb-1">{tool}</div>
              <div className="text-2xl font-semibold">{count}</div>
              <div className="text-xs text-[var(--text-muted)]">calls</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
