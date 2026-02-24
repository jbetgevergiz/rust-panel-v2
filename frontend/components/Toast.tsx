'use client';

import { useToastStore } from '@/lib/store';
import { useEffect, useState } from 'react';

const toastIcons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

const toastColors = {
  success: 'bg-green-500/20 border-green-500/50 text-green-300',
  error: 'bg-red-500/20 border-red-500/50 text-red-300',
  warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300',
  info: 'bg-blue-500/20 border-blue-500/50 text-blue-300',
};

export function Toast() {
  const { toasts, removeToast } = useToastStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed bottom-6 right-6 space-y-3 z-50 max-w-md">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            border rounded-lg p-4 flex items-center gap-3
            animate-slide-in
            ${toastColors[toast.type]}
          `}
        >
          <span className="text-lg font-bold flex-shrink-0">
            {toastIcons[toast.type]}
          </span>
          <p className="flex-1">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-lg font-bold opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
