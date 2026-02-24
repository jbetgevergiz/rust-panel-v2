'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const variantClasses = {
  default: 'border-dark-700',
  success: 'border-green-500/30 bg-dark-800/50',
  warning: 'border-yellow-500/30 bg-dark-800/50',
  danger: 'border-red-500/30 bg-dark-800/50',
};

const trendIcons = {
  up: '↑',
  down: '↓',
  stable: '→',
};

const trendColors = {
  up: 'text-green-400',
  down: 'text-red-400',
  stable: 'text-gray-400',
};

export function StatCard({
  label,
  value,
  unit,
  icon,
  trend,
  trendValue,
  variant = 'default',
}: StatCardProps) {
  return (
    <div className={cn('stat-card', variantClasses[variant])}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-gray-400 text-sm font-medium">{label}</p>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-3xl font-bold text-white">{value}</span>
            {unit && <span className="text-gray-500 text-sm">{unit}</span>}
          </div>
        </div>
        {icon && <div className="text-2xl opacity-50">{icon}</div>}
      </div>

      {trend && trendValue !== undefined && (
        <div className={cn('text-sm font-medium flex items-center gap-1', trendColors[trend])}>
          <span>{trendIcons[trend]}</span>
          <span>
            {Math.abs(trendValue)}% {trend === 'up' ? 'increase' : trend === 'down' ? 'decrease' : 'stable'}
          </span>
        </div>
      )}
    </div>
  );
}
