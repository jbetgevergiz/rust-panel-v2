'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Backup } from '@/types';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import { ConfirmModal } from '@/components/ConfirmModal';
import { formatBytes, formatDate } from '@/lib/utils';

export default function BackupsPage() {
  const params = useParams();
  const serverId = params.id as string;
  const { addToast } = useToastStore();

  const [backups, setBackups] = useState<Backup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null);
  const [action, setAction] = useState<'restore' | 'delete' | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const fetchBackups = async () => {
    try {
      const response = await apiClient.getBackups(serverId);
      if (response.success && response.data) {
        setBackups(response.data.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load backups',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, [serverId]);

  const handleCreateBackup = async () => {
    setIsCreating(true);
    try {
      const response = await apiClient.createBackup(serverId, 'manual');
      if (response.success) {
        addToast({
          type: 'success',
          message: 'Backup created successfully',
          duration: 3000,
        });
        await fetchBackups();
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to create backup',
        duration: 3000,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleAction = (backup: Backup, actionType: 'restore' | 'delete') => {
    setSelectedBackup(backup);
    setAction(actionType);
    setShowConfirm(true);
  };

  const executeAction = async () => {
    if (!selectedBackup || !action) return;

    setActionLoading(true);
    try {
      if (action === 'restore') {
        await apiClient.restoreBackup(serverId, selectedBackup.id);
        addToast({
          type: 'success',
          message: 'Backup restored. Server is restarting...',
          duration: 3000,
        });
      } else if (action === 'delete') {
        await apiClient.deleteBackup(serverId, selectedBackup.id);
        addToast({
          type: 'success',
          message: 'Backup deleted',
          duration: 3000,
        });
      }

      setShowConfirm(false);
      setSelectedBackup(null);
      setAction(null);
      await fetchBackups();
    } catch (error) {
      addToast({
        type: 'error',
        message: `Failed to ${action} backup`,
        duration: 3000,
      });
    } finally {
      setActionLoading(false);
    }
  };

  const reasonEmojis = {
    'manual': '💾',
    'pre-wipe': '💥',
    'auto': '⏰',
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Server Backups</h1>
          <p className="text-gray-400">
            {backups.length} backup{backups.length !== 1 ? 's' : ''} available
          </p>
        </div>
        <Link href={`/servers/${params.id}`} className="btn btn-secondary">
          ← Back to Server
        </Link>
      </div>

      {/* Create Backup Button */}
      <button
        onClick={handleCreateBackup}
        disabled={isCreating}
        className="btn btn-primary btn-lg w-full mb-6"
      >
        {isCreating ? '⟳ Creating Backup...' : '💾 Create Backup Now'}
      </button>

      {/* Backups List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <span className="spinner text-3xl">⟳</span>
          <span className="ml-3 text-gray-400">Loading backups...</span>
        </div>
      ) : backups.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 mb-4">No backups yet</p>
          <p className="text-sm text-gray-500">
            Create your first backup using the button above
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {backups.map((backup) => (
            <div
              key={backup.id}
              className="card flex items-center justify-between hover:border-accent-500/50 transition-all"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">
                    {reasonEmojis[backup.reason as keyof typeof reasonEmojis]}
                  </span>
                  <div>
                    <p className="font-bold capitalize">
                      {backup.reason} Backup
                    </p>
                    {backup.description && (
                      <p className="text-sm text-gray-400">
                        {backup.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>📦 {formatBytes(backup.size)}</span>
                  <span>🕐 {formatDate(backup.createdAt)}</span>
                </div>
              </div>

              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleAction(backup, 'restore')}
                  className="btn btn-sm btn-primary"
                >
                  Restore
                </button>
                <button
                  onClick={() => handleAction(backup, 'delete')}
                  className="btn btn-sm btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Storage Information */}
      {backups.length > 0 && (
        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-300 font-medium mb-2">💾 Storage Info</p>
          <p className="text-blue-200/80 text-sm">
            Total backup size:{' '}
            <strong>
              {formatBytes(
                backups.reduce((sum, b) => sum + b.size, 0)
              )}
            </strong>
          </p>
        </div>
      )}

      {/* Safety Information */}
      <div className="mt-6 bg-green-500/10 border border-green-500/30 rounded-lg p-4">
        <p className="text-green-300 font-medium mb-2">✓ Backup Safety</p>
        <ul className="text-green-200/80 text-sm space-y-1">
          <li>• Automatic backups before each scheduled wipe</li>
          <li>• Manual backups can be created anytime</li>
          <li>• Backups include complete world and player data</li>
          <li>• Backups are stored securely on your server</li>
          <li>• Restore takes a few minutes while server restarts</li>
        </ul>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title={
          action === 'restore'
            ? 'Restore Backup'
            : 'Delete Backup'
        }
        message={
          action === 'restore' ? (
            <div>
              <p className="mb-3">
                Restore this backup from{' '}
                <strong>{formatDate(selectedBackup?.createdAt || '')}</strong>?
              </p>
              <ul className="text-sm space-y-2 text-yellow-200">
                <li>✓ Server will restart</li>
                <li>✓ Current world will be replaced</li>
                <li>✓ Players will see the restored world</li>
                <li>✗ Cannot undo after restoring</li>
              </ul>
            </div>
          ) : (
            <div>
              <p className="mb-3">
                Delete backup from{' '}
                <strong>{formatDate(selectedBackup?.createdAt || '')}</strong>?
              </p>
              <p className="text-sm text-red-200">
                Size: {formatBytes(selectedBackup?.size || 0)}
              </p>
              <p className="text-sm text-red-300 mt-2">
                ✗ This cannot be undone
              </p>
            </div>
          )
        }
        confirmText={
          action === 'restore' ? 'Restore Backup' : 'Delete Backup'
        }
        isDangerous={action === 'delete' || action === 'restore'}
        onConfirm={executeAction}
        onCancel={() => {
          setShowConfirm(false);
          setSelectedBackup(null);
          setAction(null);
        }}
        isLoading={actionLoading}
      />
    </div>
  );
}
