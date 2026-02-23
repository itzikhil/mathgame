'use client';

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
}

export function ProgressBar({ current, total, label }: ProgressBarProps) {
  const percentage = Math.min((current / total) * 100, 100);

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">{label}</span>
          <span className="text-sm font-bold text-purple-600">
            {current} / {total}
          </span>
        </div>
      )}

      <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden shadow-inner">
        {/* Progress fill */}
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        >
          {/* Animated shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shine" />
        </div>

        {/* Star markers */}
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2"
            style={{ left: `${((i + 1) / total) * 100}%` }}
          >
            <span
              className={`text-sm transition-all duration-300 ${
                i < current ? 'opacity-100 scale-100' : 'opacity-30 scale-75'
              }`}
            >
              {i < current ? '⭐' : '☆'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
