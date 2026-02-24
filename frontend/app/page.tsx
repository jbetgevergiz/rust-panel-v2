'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ServerCard } from '@/components/ServerCard';
import { StatCard } from '@/components/StatCard';
import { apiClient } from '@/lib/api';
import { useServerStore, useToastStore } from '@/lib/store';
import { Server } from '@/types';

export default function Dashboard() {
  const [servers, setServers] = useState<Server[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToastStore();

  const fetchServers = async () => {
    try {
      const response = await apiClient.getServers();
      if (response.success && response.data) {
        setServers(response.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load servers',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
    const interval = setInterval(fetchServers, 5000);
    return () => clearInterval(interval);
  }, []);

  const runningCount = servers.filter((s) => s.status === 'running').length;
  const stoppedCount = servers.filter((s) => s.status === 'stopped').length;
  const totalPlayers = servers.reduce((sum, s) => sum + s.players, 0);
  const avgCpu = servers.length > 0 
    ? (servers.reduce((sum, s) => sum + s.cpu, 0) / servers.length).toFixed(1)
    : 0;

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <Link href="/servers/create" className="btn btn-primary btn-lg">
            ✨ Create Server
          </Link>
        </div>
        <p className="text-gray-400">Welcome to Rust Server Manager v2</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Servers"
          value={servers.length}
          icon="🖥️"
        />
        <StatCard
          label="Running"
          value={runningCount}
          variant="success"
          icon="▶"
        />
        <StatCard
          label="Stopped"
          value={stoppedCount}
          variant="warning"
          icon="⏸"
        />
        <StatCard
          label="Players Online"
          value={totalPlayers}
          icon="👥"
        />
      </div>

      {/* Servers Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Your Servers</h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <span className="spinner text-3xl">⟳</span>
            <span className="ml-3 text-gray-400">Loading servers...</span>
          </div>
        ) : servers.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-400 mb-4">No servers yet</p>
            <Link href="/servers/create" className="btn btn-primary">
              Create Your First Server
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {servers.map((server) => (
              <ServerCard
                key={server.id}
                server={server}
                onServerUpdate={fetchServers}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
