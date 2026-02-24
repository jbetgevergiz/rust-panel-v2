'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Server, ServerStats } from '@/types';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import { StatCard } from '@/components/StatCard';
import { Chart } from '@/components/Chart';
import { ConfirmModal } from '@/components/ConfirmModal';
import { formatUptime, formatDate } from '@/lib/utils';

export default function ServerDashboardPage() {
  const params = useParams();
  const serverId = params.id as string;
  const { addToast } = useToastStore();

  const [server, setServer] = useState<Server | null>(null);
  const [stats, setStats] = useState<ServerStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [action, setAction] = useState<'start' | 'stop' | 'restart' | 'wipe' | null>(null);

  const fetchServer = async () => {
    try {
      const response = await apiClient.getServer(serverId);
      if (response.success && response.data) {
        setServer(response.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load server details',
        duration: 3000,
      });
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiClient.getServerStats(serverId, 24);
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  useEffect(() => {
    setIsLoading(true);
    Promise.all([fetchServer(), fetchStats()]).finally(() =>
      setIsLoading(false)
    );

    const interval = setInterval(() => {
      fetchServer();
      fetchStats();
    }, 5000);

    return () => clearInterval(interval);
  }, [serverId]);

  const handleAction = async (actionType: 'start' | 'stop' | 'restart' | 'wipe') => {
    if (actionType === 'wipe') {
      setAction('wipe');
      setShowWipeConfirm(true);
    } else {
      setAction(actionType);
      setIsActionLoading(true);

      try {
        if (actionType === 'start') {
          await apiClient.startServer(serverId);
        } else if (actionType === 'stop') {
          await apiClient.stopServer(serverId);
        } else if (actionType === 'restart') {
          await apiClient.restartServer(serverId);
        }

        addToast({
          type: 'success',
          message: `Server ${actionType} command sent`,
          duration: 3000,
        });

        await fetchServer();
      } catch (error) {
        addToast({
          type: 'error',
          message: `Failed to ${actionType} server`,
          duration: 3000,
        });
      } finally {
        setIsActionLoading(false);
        setAction(null);
      }
    }
  };

  const executeWipe = async () => {
    setIsActionLoading(true);
    try {
      await apiClient.manualWipe(serverId);
      addToast({
        type: 'success',
        message: 'Server wiped and restarting...',
        duration: 3000,
      });
      setShowWipeConfirm(false);
      await fetchServer();
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to wipe server',
        duration: 3000,
      });
    } finally {
      setIsActionLoading(false);
      setAction(null);
    }
  };

  const handleBackup = async () => {
    try {
      await apiClient.createBackup(serverId, 'manual');
      addToast({
        type: 'success',
        message: 'Backup created successfully',
        duration: 3000,
      });
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to create backup',
        duration: 3000,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-screen">
        <span className="spinner text-4xl">⟳</span>
        <span className="ml-3 text-gray-400">Loading server...</span>
      </div>
    );
  }

  if (!server) {
    return (
      <div className="p-6 lg:p-8">
        <div className="card text-center py-12">
          <p className="text-gray-400 mb-4">Server not found</p>
          <Link href="/" className="btn btn-primary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">{server.name}</h1>
            <p className="text-gray-400">
              {server.description || 'No description provided'}
            </p>
          </div>
          <span className={`badge ${server.status === 'running' ? 'badge-success' : server.status === 'stopped' ? 'badge-error' : 'badge-warning'}`}>
            {server.status.charAt(0).toUpperCase() + server.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {server.status === 'running' ? (
          <>
            <button
              onClick={() => handleAction('restart')}
              disabled={isActionLoading}
              className="btn btn-secondary"
            >
              {isActionLoading && action === 'restart' ? '⟳ Restarting...' : '⟳ Restart'}
            </button>
            <button
              onClick={() => handleAction('stop')}
              disabled={isActionLoading}
              className="btn btn-danger"
            >
              {isActionLoading && action === 'stop' ? '◼ Stopping...' : '◼ Stop'}
            </button>
            <button
              onClick={() => handleAction('wipe')}
              className="btn bg-red-600 hover:bg-red-700 text-white"
            >
              💥 Wipe Server
            </button>
          </>
        ) : (
          <button
            onClick={() => handleAction('start')}
            disabled={isActionLoading}
            className="btn btn-success btn-lg"
          >
            {isActionLoading && action === 'start' ? '▶ Starting...' : '▶ Start Server'}
          </button>
        )}

        <button
          onClick={handleBackup}
          className="btn btn-primary"
        >
          💾 Backup
        </button>

        <Link
          href={`/servers/${serverId}/console`}
          className="btn btn-secondary"
        >
          💻 Console
        </Link>

        <Link
          href={`/servers/${serverId}/players`}
          className="btn btn-secondary"
        >
          👥 Players
        </Link>

        <Link
          href={`/servers/${serverId}/config`}
          className="btn btn-secondary"
        >
          ⚙ Config
        </Link>
      </div>

      {/* Server Info Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Port" value={server.port} />
        <StatCard label="Query Port" value={server.queryPort} />
        <StatCard label="Players" value={`${server.players}/${server.maxPlayers}`} />
        <StatCard label="FPS" value={server.fps} />
      </div>

      {/* 3-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left: Real-time Stats */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold">Real-time Stats</h3>
          <StatCard label="CPU Usage" value={`${server.cpu}%`} unit="%" icon="📊" />
          <StatCard label="RAM Usage" value={`${server.ram}%`} unit="%" icon="💾" />
          <StatCard label="FPS" value={server.fps} unit="fps" icon="⚡" />
          <StatCard
            label="Uptime"
            value={formatUptime(server.uptime)}
            icon="⏱"
          />
        </div>

        {/* Center: Charts */}
        <div className="lg:col-span-2">
          <Chart data={stats} title="24h Performance" height={400} />
        </div>
      </div>

      {/* Navigation Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href={`/servers/${serverId}/wipe`}
          className="card hover:border-accent-500/50 transition-all text-center py-6"
        >
          <p className="text-3xl mb-2">💥</p>
          <p className="font-bold">Wipe Schedule</p>
          <p className="text-sm text-gray-400">Manage wipe settings</p>
        </Link>

        <Link
          href={`/servers/${serverId}/backups`}
          className="card hover:border-accent-500/50 transition-all text-center py-6"
        >
          <p className="text-3xl mb-2">📦</p>
          <p className="font-bold">Backups</p>
          <p className="text-sm text-gray-400">View & restore backups</p>
        </Link>

        <Link
          href={`/servers/${serverId}/config`}
          className="card hover:border-accent-500/50 transition-all text-center py-6"
        >
          <p className="text-3xl mb-2">⚙</p>
          <p className="font-bold">Configuration</p>
          <p className="text-sm text-gray-400">Edit server settings</p>
        </Link>
      </div>

      <ConfirmModal
        isOpen={showWipeConfirm}
        title="Wipe Server"
        message={
          <div>
            <p className="mb-3">
              Are you sure you want to wipe <strong>{server.name}</strong>?
            </p>
            <ul className="text-sm space-y-2 text-yellow-200">
              <li>✓ A backup will be created before wipe</li>
              <li>✓ All player builds will be deleted</li>
              <li>✓ Server will restart automatically</li>
              <li>✗ This action cannot be undone</li>
            </ul>
          </div>
        }
        confirmText="Wipe Server"
        isDangerous
        onConfirm={executeWipe}
        onCancel={() => setShowWipeConfirm(false)}
        isLoading={isActionLoading}
      />
    </div>
  );
}
