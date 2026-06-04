'use client'

import { getHealthStatus } from '@/lib/utils'

interface HealthScoreProps {
  percentage: number
  size?: 'sm' | 'md' | 'lg'
}

export function HealthScore({ percentage, size = 'md' }: HealthScoreProps) {
  const health = getHealthStatus(percentage)

  const sizeClasses = {
    sm: 'w-12 h-12 text-sm',
    md: 'w-24 h-24 text-2xl',
    lg: 'w-32 h-32 text-4xl',
  }

  const ringColorClass =
    health.status === 'healthy'
      ? 'ring-green-500'
      : health.status === 'warning'
        ? 'ring-yellow-500'
        : 'ring-red-500'

  return (
    <div
      className={`${sizeClasses[size]} rounded-full ring-4 ${ringColorClass} flex items-center justify-center font-bold text-center`}
      style={{
        background: `conic-gradient(
          ${
            health.status === 'healthy'
              ? '#22c55e'
              : health.status === 'warning'
                ? '#eab308'
                : '#ef4444'
          } 0deg ${percentage * 3.6}deg,
          #e5e7eb ${percentage * 3.6}deg 360deg
        )`,
      }}
    >
      <div
        className={`${sizeClasses[size]} rounded-full bg-white flex items-center justify-center`}
        style={{
          width: `calc(100% - 8px)`,
          height: `calc(100% - 8px)`,
        }}
      >
        <div>
          <div className="font-bold">{Math.min(Math.round(percentage), 100)}%</div>
          <div className="text-xs text-gray-600">{health.label}</div>
        </div>
      </div>
    </div>
  )
}
