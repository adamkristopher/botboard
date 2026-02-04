'use client';

export default function EndpointError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[400px] flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <h1
          className="text-xl font-semibold mb-2"
          style={{ color: 'var(--level-error)' }}
        >
          Failed to load endpoint
        </h1>
        <p
          className="text-sm mb-4"
          style={{ color: 'var(--text-muted)' }}
        >
          {error.message || 'Could not load the endpoint data'}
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
