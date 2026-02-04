/**
 * DateNavigator Component
 * Quick navigation between log dates
 */

'use client';

interface DateNavigatorProps {
  currentDate: string;
  availableDates: string[];
  onDateChange: (date: string) => void;
}

export default function DateNavigator({
  currentDate,
  availableDates,
  onDateChange,
}: DateNavigatorProps) {
  const currentIndex = availableDates.indexOf(currentDate);
  const hasPrev = currentIndex < availableDates.length - 1;
  const hasNext = currentIndex > 0;

  const goToPrev = () => {
    if (hasPrev) {
      onDateChange(availableDates[currentIndex + 1]);
    }
  };

  const goToNext = () => {
    if (hasNext) {
      onDateChange(availableDates[currentIndex - 1]);
    }
  };

  const goToToday = () => {
    if (availableDates.length > 0) {
      onDateChange(availableDates[0]);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={goToPrev}
        disabled={!hasPrev}
        className="px-3 py-1.5 text-sm rounded bg-[var(--bg-tertiary)] hover:bg-[var(--border)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Previous day"
      >
        &larr; Prev
      </button>

      <span className="text-sm text-gray-400 px-2">
        {currentDate}
      </span>

      <button
        onClick={goToNext}
        disabled={!hasNext}
        className="px-3 py-1.5 text-sm rounded bg-[var(--bg-tertiary)] hover:bg-[var(--border)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Next day"
      >
        Next &rarr;
      </button>

      <button
        onClick={goToToday}
        disabled={currentIndex === 0}
        className="px-3 py-1.5 text-sm rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ml-2"
      >
        Today
      </button>
    </div>
  );
}
