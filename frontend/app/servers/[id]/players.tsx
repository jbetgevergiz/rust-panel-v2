'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Player } from '@/types';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import { ConfirmModal } from '@/components/ConfirmModal';
import { formatDate } from '@/lib/utils';

export default function PlayersPage() {
  const params = useParams();
  const serverId = params.id as string;
  const { addToast } = useToastStore();

  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [action, setAction] = useState<'kick' | 'ban' | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [reason, setReason] = useState('');

  const fetchPlayers = async () => {
    try {
      const response = await apiClient.getPlayers(serverId);
      if (response.success && response.data) {
        setPlayers(response.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load players',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
    const interval = setInterval(fetchPlayers, 5000);
    return () => clearInterval(interval);
  }, [serverId]);

  const handleAction = (player: Player, actionType: 'kick' | 'ban') => {
    setSelectedPlayer(player);
    setAction(actionType);
    setShowConfirm(true);
  };

  const executeAction = async () => {
    if (!selectedPlayer || !action) return;

    setActionLoading(true);
    try {
      if (action === 'kick') {
        await apiClient.kickPlayer(serverId, selectedPlayer.steamId, reason);
      } else {
        await apiClient.banPlayer(serverId, selectedPlayer.steamId, reason);
      }

      addToast({
        type: 'success',
        message: `Player ${action}ed successfully`,
        duration: 3000,
      });

      setShowConfirm(false);
      setSelectedPlayer(null);
      setAction(null);
      setReason('');
      await fetchPlayers();
    } catch (error) {
      addToast({
        type: 'error',
        message: `Failed to ${action} player`,
        duration: 3000,
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Server Players</h1>
          <p className="text-gray-400">
            {players.length} player{players.length !== 1 ? 's' : ''} online
          </p>
        </div>
        <Link href={`/servers/${params.id}`} className="btn btn-secondary">
          ← Back to Server
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <span className="spinner text-3xl">⟳</span>
          <span className="ml-3 text-gray-400">Loading players...</span>
        </div>
      ) : players.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400">No players online</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Player Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Steam ID
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Level
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Health
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Connected
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {players.map((player) => (
                <tr
                  key={player.steamId}
                  className="border-b border-dark-700 hover:bg-dark-700/50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium">{player.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-400 font-mono">
                    {player.steamId}
                  </td>
                  <td className="px-4 py-3">{player.level}</td>
                  <td className="px-4 py-3">
                    <div className="w-16 h-2 bg-dark-600 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${(player.health / 100) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {formatDate(player.connectedAt)}
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => handleAction(player, 'kick')}
                      className="btn btn-sm btn-secondary"
                    >
                      Kick
                    </button>
                    <button
                      onClick={() => handleAction(player, 'ban')}
                      className="btn btn-sm btn-danger"
                    >
                      Ban
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={showConfirm}
        title={`${action?.charAt(0).toUpperCase()}${action?.slice(1)} Player`}
        message={
          <div className="space-y-3">
            <p>
              Are you sure you want to {action}{' '}
              <strong>{selectedPlayer?.name}</strong>?
            </p>
            <div>
              <label className="block text-sm font-medium mb-2">
                Reason (optional)
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Griefing, spam, etc."
                className="input w-full text-sm"
              />
            </div>
          </div>
        }
        confirmText={action === 'kick' ? 'Kick Player' : 'Ban Player'}
        isDangerous={action === 'ban'}
        onConfirm={executeAction}
        onCancel={() => {
          setShowConfirm(false);
          setSelectedPlayer(null);
          setAction(null);
          setReason('');
        }}
        isLoading={actionLoading}
      />
    </div>
  );
}
