'use client';

import { useState } from 'react';
import { useToastStore } from '@/lib/store';

export default function SettingsPage() {
  const { addToast } = useToastStore();
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: true,
    autoBackup: true,
    refreshInterval: 5,
  });

  const handleChange = (key: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    // Save settings to localStorage
    localStorage.setItem('rust-panel-settings', JSON.stringify(settings));
    addToast({
      type: 'success',
      message: 'Settings saved',
      duration: 3000,
    });
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Settings</h1>
        <p className="text-gray-400">Customize your Rust Server Manager experience</p>
      </div>

      <div className="space-y-6">
        {/* General Settings */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">⚙️ General</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-400">
                  Use dark theme (currently enabled)
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => handleChange('darkMode', e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="border-t border-dark-700 pt-4">
              <p className="font-medium mb-2">Auto-refresh Interval</p>
              <select
                value={settings.refreshInterval}
                onChange={(e) => handleChange('refreshInterval', parseInt(e.target.value))}
                className="select w-full"
              >
                <option value={5}>Every 5 seconds (Fast)</option>
                <option value={10}>Every 10 seconds</option>
                <option value={30}>Every 30 seconds</option>
                <option value={60}>Every 1 minute (Slow)</option>
              </select>
              <p className="text-xs text-gray-500 mt-2">
                How often server stats refresh automatically
              </p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">🔔 Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Enable Notifications</p>
                <p className="text-sm text-gray-400">
                  Get alerts for server events
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleChange('notifications', e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            {settings.notifications && (
              <>
                <div className="border-t border-dark-700 pt-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">Server Down</p>
                    <input type="checkbox" defaultChecked className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-medium">Wipe Complete</p>
                  <input type="checkbox" defaultChecked className="w-5 h-5" />
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-medium">Backup Failed</p>
                  <input type="checkbox" defaultChecked className="w-5 h-5" />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Backup Settings */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">💾 Backups</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-backup Before Wipe</p>
                <p className="text-sm text-gray-400">
                  Automatically backup servers before scheduled wipes
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoBackup}
                onChange={(e) => handleChange('autoBackup', e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* API Settings */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">🔌 API Configuration</h2>
          <div className="space-y-3 bg-dark-700 rounded-lg p-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                API Endpoint
              </p>
              <p className="font-mono text-sm">
                {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                Status
              </p>
              <p className="text-sm">
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block mr-2"></span>
                Connected
              </p>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">ℹ️ About</h2>
          <div className="space-y-2 text-sm text-gray-400">
            <div>
              <p className="font-medium text-gray-300">Version</p>
              <p>v2.0.0</p>
            </div>
            <div>
              <p className="font-medium text-gray-300">Built With</p>
              <p>Next.js 16, React 19, TypeScript, Tailwind CSS</p>
            </div>
            <div>
              <p className="font-medium text-gray-300">Framework</p>
              <p>Rust Server Lifecycle Manager</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="btn btn-primary w-full btn-lg"
        >
          ✓ Save Settings
        </button>
      </div>
    </div>
  );
}
