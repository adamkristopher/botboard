/**
 * StatsCard Component
 * Displays a metric with label
 */

interface StatsCardProps {
  label: string;
  value: string | number;
  variant?: 'default' | 'error' | 'warn';
}

export default function StatsCard({ label, value, variant = 'default' }: StatsCardProps) {
  const valueColorClass = {
    default: 'text-white',
    error: 'text-red-400',
    warn: 'text-amber-400',
  }[variant];

  return (
    <div className="stats-card">
      <div className={`text-2xl font-semibold ${valueColorClass}`}>
        {value}
      </div>
      <div className="text-sm text-gray-400 mt-1">
        {label}
      </div>
    </div>
  );
}
