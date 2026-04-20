export default function UsageBar({ used = 0, limit = 0, label }) {
  const ratio = limit ? Math.min((used / limit) * 100, 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span>{limit ? `${Math.max(limit - used, 0)} left` : 'Unlimited'}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-800">
        <div className="h-full rounded-full bg-clarix-accent" style={{ width: `${ratio}%` }} />
      </div>
    </div>
  );
}
