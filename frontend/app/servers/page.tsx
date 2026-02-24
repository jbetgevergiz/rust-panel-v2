'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ServerCard } from '@/components/ServerCard';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import { Server } from '@/types';

export default function ServersPage() {
  const [servers, setServers] = useState<Server[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'running' | 'stopped'>('all');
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

  const filteredServers = servers.filter((server) => {
    if (filterStatus === 'all') return true;
    return server.status === filterStatus;
  });

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">All Servers</h1>
          <p className="text-gray-400">
            {filteredServers.length} server{filteredServers.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <Link href="/servers/create" className="btn btn-primary btn-lg">
          ✨ Create Server
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {(['all', 'running', 'stopped'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`btn ${
              filterStatus === status
                ? 'btn-primary'
                : 'btn-secondary'
            }`}
          >
            {status === 'all' && '📊 All'}
            {status === 'running' && '▶ Running'}
            {status === 'stopped' && '⏸ Stopped'}
          </button>
        ))}
      </div>

      {/* Servers Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <span className="spinner text-3xl">⟳</span>
          <span className="ml-3 text-gray-400">Loading servers...</span>
        </div>
      ) : filteredServers.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 mb-4">
            {servers.length === 0
              ? 'No servers yet'
              : 'No servers match this filter'}
          </p>
          <Link href="/servers/create" className="btn btn-primary">
            Create Your First Server
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredServers.map((server) => (
            <ServerCard
              key={server.id}
              server={server}
              onServerUpdate={fetchServers}
            />
          ))}
        </div>
      )}
    </div>
  );
}
