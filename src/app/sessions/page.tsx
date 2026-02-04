'use client';

import Link from 'next/link';

export default function SessionsPage() {
  return (
    <div className="min-h-screen p-6">
      <header className="mb-8">
        <div className="page-header mb-2">
          <Link href="/" className="back-link">← Back</Link>
          <h1 className="text-xl font-semibold">Sessions</h1>
        </div>
        <p className="text-sm text-[var(--text-muted)]">Agent session transcripts</p>
      </header>

      <div className="text-[var(--text-muted)]">
        Session viewer coming soon. Sessions are stored in ~/.openclaw/agents/
      </div>
    </div>
  );
}
