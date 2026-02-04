'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <h1
          className="text-xl font-semibold mb-2"
          style={{ color: 'var(--level-error)' }}
        >
          Something went wrong
        </h1>
        <p
          className="text-sm mb-4"
          style={{ color: 'var(--text-muted)' }}
        >
          {error.message || 'An unexpected error occurred'}
        </p>
        <button
          onClick={reset}
          className="px-4 py-2 rounded font-medium"
          style={{
            background: 'var(--teal-bright)',
            color: 'var(--teal-dark)',
          }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
