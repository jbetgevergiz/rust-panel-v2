'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { WipeSchedule, Wipe } from '@/types';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import { ConfirmModal } from '@/components/ConfirmModal';
import { formatDate } from '@/lib/utils';

export default function WipePage() {
  const params = useParams();
  const serverId = params.id as string;
  const { addToast } = useToastStore();

  const [schedule, setSchedule] = useState<WipeSchedule | null>(null);
  const [wipes, setWipes] = useState<Wipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [customDays, setCustomDays] = useState<string>('');

  const fetchData = async () => {
    try {
      const [scheduleRes, wipesRes] = await Promise.all([
        apiClient.getWipeSchedule(serverId),
        apiClient.getWipeHistory(serverId),
      ]);

      if (scheduleRes.success && scheduleRes.data) {
        setSchedule(scheduleRes.data);
      }
      if (wipesRes.success && wipesRes.data) {
        setWipes(wipesRes.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load wipe data',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [serverId]);

  const handleScheduleChange = (cadence: string) => {
    if (schedule) {
      setSchedule({
        ...schedule,
        cadence: cadence as 'weekly' | 'biweekly' | 'monthly' | 'custom',
      });
    }
  };

  const handleSaveSchedule = async () => {
    if (!schedule) return;

    setIsSaving(true);
    try {
      const response = await apiClient.updateWipeSchedule(serverId, {
        cadence: schedule.cadence,
        customDays:
          schedule.cadence === 'custom'
            ? parseInt(customDays) || undefined
            : undefined,
      });

      if (response.success) {
        addToast({
          type: 'success',
          message: 'Wipe schedule updated',
          duration: 3000,
        });
        await fetchData();
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to update wipe schedule',
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleManualWipe = async () => {
    try {
      const response = await apiClient.manualWipe(serverId);
      if (response.success) {
        addToast({
          type: 'success',
          message: 'Server wipe initiated. Creating backup and restarting...',
          duration: 3000,
        });
        setShowWipeConfirm(false);
        await fetchData();
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to wipe server',
        duration: 3000,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-screen">
        <span className="spinner text-4xl">⟳</span>
        <span className="ml-3 text-gray-400">Loading wipe data...</span>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Wipe Management</h1>
          <p className="text-gray-400">Schedule and manage server wipes</p>
        </div>
        <Link href={`/servers/${params.id}`} className="btn btn-secondary">
          ← Back to Server
        </Link>
      </div>

      <div className="space-y-6">
        {/* Current Schedule */}
        {schedule && (
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">📅 Current Wipe Schedule</h2>

            <div className="bg-dark-700 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Cadence
                  </p>
                  <p className="text-lg font-bold capitalize">
                    {schedule.cadence}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Next Wipe
                  </p>
                  <p className="text-lg font-bold">
                    {formatDate(schedule.nextWipeDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium">
                Change Wipe Frequency
              </label>
              <select
                value={schedule.cadence}
                onChange={(e) => handleScheduleChange(e.target.value)}
                className="select w-full"
              >
                <option value="weekly">Weekly (Every 7 days)</option>
                <option value="biweekly">Bi-weekly (Every 14 days)</option>
                <option value="monthly">Monthly (Every 30 days)</option>
                <option value="custom">Custom</option>
              </select>

              {schedule.cadence === 'custom' && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Days Between Wipes
                  </label>
                  <input
                    type="number"
                    value={customDays || schedule.customDays || ''}
                    onChange={(e) => setCustomDays(e.target.value)}
                    min="1"
                    placeholder="e.g., 10"
                    className="input w-full"
                  />
                </div>
              )}

              <button
                onClick={handleSaveSchedule}
                disabled={isSaving}
                className="btn btn-primary w-full"
              >
                {isSaving ? '⟳ Saving...' : '✓ Save Schedule'}
              </button>
            </div>
          </div>
        )}

        {/* Manual Wipe */}
        <div className="card border-red-500/30 bg-red-500/10">
          <h2 className="text-2xl font-bold mb-4">💥 Manual Wipe</h2>
          <p className="text-gray-300 mb-4">
            Trigger an immediate server wipe. A backup will be created automatically.
          </p>
          <button
            onClick={() => setShowWipeConfirm(true)}
            className="btn bg-red-600 hover:bg-red-700 text-white w-full"
          >
            💥 Wipe Server Now
          </button>
        </div>

        {/* Wipe History */}
        {wipes.length > 0 && (
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">📜 Wipe History</h2>
            <div className="space-y-2">
              {wipes.slice(0, 10).map((wipe) => (
                <div
                  key={wipe.id}
                  className="flex items-center justify-between p-3 bg-dark-700 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{wipe.reason}</p>
                    <p className="text-xs text-gray-500">
                      {formatDate(wipe.wipedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Seed</p>
                    <p className="font-mono text-sm">{wipe.mapSeed}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {wipes.length === 0 && (
          <div className="card text-center py-8">
            <p className="text-gray-400">No wipe history yet</p>
          </div>
        )}

        {/* Information */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-blue-300 font-medium mb-2">ℹ️ About Wipes</p>
          <ul className="text-blue-200/80 text-sm space-y-1">
            <li>• Automatic backups are created before each wipe</li>
            <li>• Server restarts after wipe completes</li>
            <li>• Map is regenerated with a new or same seed</li>
            <li>• All player structures and items are deleted</li>
            <li>
              • Player accounts and progression may be preserved (if configured)
            </li>
          </ul>
        </div>
      </div>

      <ConfirmModal
        isOpen={showWipeConfirm}
        title="Wipe Server"
        message={
          <div>
            <p className="mb-3">
              Are you sure you want to wipe the server immediately?
            </p>
            <ul className="text-sm space-y-2 text-yellow-200">
              <li>✓ A backup will be created before wipe</li>
              <li>✓ All builds will be deleted</li>
              <li>✓ Map will be regenerated</li>
              <li>✓ Server will restart automatically</li>
              <li>✗ This action cannot be undone</li>
            </ul>
          </div>
        }
        confirmText="Wipe Server"
        isDangerous
        onConfirm={handleManualWipe}
        onCancel={() => setShowWipeConfirm(false)}
      />
    </div>
  );
}
