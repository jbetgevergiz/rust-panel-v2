'use client';

import Link from 'next/link';
import { Server } from '@/types';
import { getServerStatusColor, getServerStatusBgColor } from '@/lib/utils';
import { ConfirmModal } from './ConfirmModal';
import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';

interface ServerCardProps {
  server: Server;
  onServerUpdate?: () => void;
}

export function ServerCard({ server, onServerUpdate }: ServerCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [action, setAction] = useState<'start' | 'stop' | 'restart' | null>(null);
  const { addToast } = useToastStore();

  const handleAction = async (actionType: 'start' | 'stop' | 'restart') => {
    setAction(actionType);
    setShowConfirm(true);
  };

  const executeAction = async () => {
    if (!action) return;

    setIsLoading(true);
    try {
      if (action === 'start') {
        await apiClient.startServer(server.id);
      } else if (action === 'stop') {
        await apiClient.stopServer(server.id);
      } else if (action === 'restart') {
        await apiClient.restartServer(server.id);
      }

      addToast({
        type: 'success',
        message: `Server ${action} command sent`,
        duration: 3000,
      });

      onServerUpdate?.();
    } catch (error) {
      addToast({
        type: 'error',
        message: `Failed to ${action} server`,
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
      setAction(null);
    }
  };

  const statusColor = getServerStatusColor(server.status);
  const statusBgColor = getServerStatusBgColor(server.status);

  return (
    <>
      <div className="card hover:border-accent-500/50 transition-all duration-200 cursor-default">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">{server.name}</h3>
            <p className="text-sm text-gray-400">{server.description || 'No description'}</p>
          </div>
          <span className={`badge ${statusBgColor} ${statusColor}`}>
            {server.status.charAt(0).toUpperCase() + server.status.slice(1)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Players</p>
            <p className="text-2xl font-bold">
              {server.players}
              <span className="text-gray-500 text-lg ml-1">/ {server.maxPlayers}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Port</p>
            <p className="text-2xl font-bold">{server.port}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">CPU</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-500"
                  style={{ width: `${Math.min(server.cpu, 100)}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold w-8 text-right">{server.cpu}%</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">RAM</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500"
                  style={{ width: `${Math.min(server.ram, 100)}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold w-8 text-right">{server.ram}%</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/servers/${server.id}`} className="btn btn-primary flex-1">
            Manage
          </Link>
          {server.status === 'running' ? (
            <>
              <button
                onClick={() => handleAction('restart')}
                className="btn btn-secondary"
                title="Restart server"
              >
                ⟳
              </button>
              <button
                onClick={() => handleAction('stop')}
                className="btn btn-danger"
                title="Stop server"
              >
                ◼
              </button>
            </>
          ) : (
            <button
              onClick={() => handleAction('start')}
              className="btn btn-success flex-1"
            >
              Start
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title={`${action?.charAt(0).toUpperCase()}${action?.slice(1)} Server`}
        message={`Are you sure you want to ${action} ${server.name}?`}
        confirmText={action?.charAt(0).toUpperCase() + action?.slice(1)}
        isDangerous={action === 'stop'}
        onConfirm={executeAction}
        onCancel={() => {
          setShowConfirm(false);
          setAction(null);
        }}
        isLoading={isLoading}
      />
    </>
  );
}
