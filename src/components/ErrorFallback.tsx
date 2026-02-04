'use client';

interface ErrorFallbackProps {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorFallback({
  message = 'Failed to load',
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div
      className="p-4 text-center"
      style={{ color: 'var(--text-muted)' }}
    >
      <p className="text-sm mb-2">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs underline"
          style={{ color: 'var(--teal)' }}
        >
          Retry
        </button>
      )}
    </div>
  );
}
