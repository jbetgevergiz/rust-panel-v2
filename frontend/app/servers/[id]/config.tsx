'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ServerConfig } from '@/types';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';

export default function ConfigPage() {
  const params = useParams();
  const serverId = params.id as string;
  const { addToast } = useToastStore();

  const [config, setConfig] = useState<ServerConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchConfig = async () => {
    try {
      const response = await apiClient.getServerConfig(serverId);
      if (response.success && response.data) {
        setConfig(response.data);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to load server configuration',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, [serverId]);

  const handleChange = (field: keyof ServerConfig, value: any) => {
    setConfig((prev) => {
      if (!prev) return null;
      return { ...prev, [field]: value };
    });
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!config) return;

    setIsSaving(true);
    try {
      const response = await apiClient.updateServerConfig(serverId, config);
      if (response.success) {
        addToast({
          type: 'success',
          message: 'Configuration saved successfully',
          duration: 3000,
        });
        setHasChanges(false);
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to save configuration',
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-screen">
        <span className="spinner text-4xl">⟳</span>
        <span className="ml-3 text-gray-400">Loading configuration...</span>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="p-6 lg:p-8">
        <div className="card text-center py-12">
          <p className="text-gray-400 mb-4">Configuration not found</p>
          <Link href={`/servers/${serverId}`} className="btn btn-primary">
            Back to Server
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Server Configuration</h1>
          <p className="text-gray-400">Manage all server settings</p>
        </div>
        <Link href={`/servers/${params.id}`} className="btn btn-secondary">
          ← Back to Server
        </Link>
      </div>

      <div className="space-y-6">
        {/* World Settings */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">🌍 World Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Map Size
              </label>
              <select
                value={config.mapSize}
                onChange={(e) =>
                  handleChange('mapSize', parseInt(e.target.value))
                }
                className="select w-full"
              >
                <option value={1000}>1000x1000 (Small)</option>
                <option value={2000}>2000x2000 (Medium)</option>
                <option value={3000}>3000x3000 (Large)</option>
                <option value={4000}>4000x4000 (XL)</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                ⚠️ Changes require server restart
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Map Seed
              </label>
              <input
                type="text"
                value={config.seed}
                onChange={(e) => handleChange('seed', e.target.value)}
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                ⚠️ Changes require server restart
              </p>
            </div>
          </div>
        </div>

        {/* Game Settings */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">🎮 Game Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Loot Amplification ({config.lootAmplification}x)
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={config.lootAmplification}
                onChange={(e) =>
                  handleChange('lootAmplification', parseFloat(e.target.value))
                }
                className="w-full h-2 bg-dark-700 rounded-full appearance-none cursor-pointer"
              />
              <p className="text-xs text-gray-500 mt-1">
                Higher values = more loot drops
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Decay Rate ({(config.decayRate * 100).toFixed(0)}%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={config.decayRate}
                onChange={(e) =>
                  handleChange('decayRate', parseFloat(e.target.value))
                }
                className="w-full h-2 bg-dark-700 rounded-full appearance-none cursor-pointer"
              />
              <p className="text-xs text-gray-500 mt-1">
                How fast buildings decay when not maintained
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Difficulty
              </label>
              <select
                value={config.difficulty}
                onChange={(e) =>
                  handleChange(
                    'difficulty',
                    e.target.value as 'Easy' | 'Medium' | 'Hard'
                  )
                }
                className="select w-full"
              >
                <option value="Easy">Easy (More loot, faster progression)</option>
                <option value="Medium">Medium (Balanced)</option>
                <option value="Hard">Hard (Challenging, less resources)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Max Players ({config.maxPlayers})
              </label>
              <input
                type="number"
                value={config.maxPlayers}
                onChange={(e) =>
                  handleChange('maxPlayers', parseInt(e.target.value) || 0)
                }
                min="1"
                max="300"
                className="input w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum concurrent players allowed
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">📝 Description</h2>
          <textarea
            value={config.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Server description shown in the server browser"
            className="input w-full h-24 resize-none"
          />
        </div>

        {/* Warning */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <p className="text-yellow-300 font-medium mb-2">⚠️ Important Notes</p>
          <ul className="text-yellow-200/80 text-sm space-y-1">
            <li>
              • Some settings require a server restart to take effect
            </li>
            <li>• Changes to map size or seed require map regeneration</li>
            <li>• Player data is preserved when applying configuration changes</li>
          </ul>
        </div>

        {/* Save Button */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              setConfig(null);
              setHasChanges(false);
              fetchConfig();
            }}
            disabled={!hasChanges || isSaving}
            className="btn btn-secondary"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className="btn btn-primary flex-1"
          >
            {isSaving ? '⟳ Saving...' : '✓ Save Configuration'}
          </button>
        </div>
      </div>
    </div>
  );
}
