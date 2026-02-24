'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from '@/components/ConfirmModal';
import { apiClient } from '@/lib/api';
import { useToastStore } from '@/lib/store';
import {
  validateServerName,
  validatePort,
  validateMaxPlayers,
  validateMapSize,
  generateRandomSeed,
} from '@/lib/utils';

type Step = 1 | 2 | 3 | 4 | 5;

interface FormData {
  name: string;
  description: string;
  mapSize: number;
  seed: string;
  autoSeed: boolean;
  lootAmplification: number;
  decayRate: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  maxPlayers: number;
  wipeSchedule: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  customDays?: number;
}

export default function CreateServerPage() {
  const router = useRouter();
  const { addToast } = useToastStore();
  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    mapSize: 2000,
    seed: generateRandomSeed(),
    autoSeed: true,
    lootAmplification: 1,
    decayRate: 0.1,
    difficulty: 'Medium',
    maxPlayers: 100,
    wipeSchedule: 'weekly',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (currentStep: Step): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!validateServerName(formData.name)) {
        newErrors.name = 'Server name must be 3-64 characters';
      }
    } else if (currentStep === 2) {
      if (!validateMapSize(formData.mapSize)) {
        newErrors.mapSize = 'Invalid map size';
      }
      if (!formData.autoSeed && !formData.seed) {
        newErrors.seed = 'Please enter a seed or use auto-generation';
      }
    } else if (currentStep === 3) {
      if (
        formData.lootAmplification < 0.1 ||
        formData.lootAmplification > 10
      ) {
        newErrors.lootAmplification =
          'Loot amplification must be between 0.1 and 10';
      }
      if (formData.decayRate < 0 || formData.decayRate > 1) {
        newErrors.decayRate = 'Decay rate must be between 0 and 1';
      }
      if (!validateMaxPlayers(formData.maxPlayers)) {
        newErrors.maxPlayers = 'Max players must be between 1 and 300';
      }
    } else if (currentStep === 4) {
      if (
        formData.wipeSchedule === 'custom' &&
        (!formData.customDays || formData.customDays < 1)
      ) {
        newErrors.customDays = 'Days must be at least 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      if (step === 5) {
        setShowConfirm(true);
      } else {
        setStep((step + 1) as Step);
      }
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
      setErrors({});
    }
  };

  const handleCreateServer = async () => {
    setIsSubmitting(true);
    try {
      const response = await apiClient.createServer({
        name: formData.name,
        description: formData.description,
        mapSize: formData.mapSize,
        seed: formData.seed,
        lootAmplification: formData.lootAmplification,
        decayRate: formData.decayRate,
        difficulty: formData.difficulty,
        maxPlayers: formData.maxPlayers,
        wipeSchedule: {
          cadence: formData.wipeSchedule,
          customDays: formData.customDays,
        },
      });

      if (response.success) {
        addToast({
          type: 'success',
          message: 'Server created successfully!',
          duration: 3000,
        });
        router.push('/');
      }
    } catch (error) {
      addToast({
        type: 'error',
        message: 'Failed to create server',
        duration: 3000,
      });
    } finally {
      setIsSubmitting(false);
      setShowConfirm(false);
    }
  };

  const progressPercentage = (step / 5) * 100;

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Create New Server</h1>
        <p className="text-gray-400">Set up your Rust server in 5 easy steps</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">Step {step} of 5</span>
          <span className="text-sm text-gray-400">{progressPercentage.toFixed(0)}%</span>
        </div>
        <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent-500 to-orange-600 transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="card mb-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Server Name & Description</h2>
            <div>
              <label className="block text-sm font-medium mb-2">
                Server Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="My Awesome Rust Server"
                className="input w-full"
              />
              {errors.name && (
                <p className="text-red-400 text-sm mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Optional server description (PvP, survival, roleplay, etc.)"
                className="input w-full h-24 resize-none"
              />
            </div>
          </div>
        )}

        {/* Step 2: World Settings */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">World Settings</h2>
            <div>
              <label className="block text-sm font-medium mb-2">
                Map Size
              </label>
              <select
                value={formData.mapSize}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    mapSize: parseInt(e.target.value),
                  })
                }
                className="select w-full"
              >
                <option value={1000}>1000x1000 (Small)</option>
                <option value={2000}>2000x2000 (Medium)</option>
                <option value={3000}>3000x3000 (Large)</option>
                <option value={4000}>4000x4000 (XL)</option>
              </select>
              {errors.mapSize && (
                <p className="text-red-400 text-sm mt-1">{errors.mapSize}</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  checked={formData.autoSeed}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      autoSeed: e.target.checked,
                      seed: e.target.checked ? generateRandomSeed() : formData.seed,
                    })
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">
                  Auto-generate Seed
                </span>
              </label>
            </div>

            {!formData.autoSeed && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Map Seed
                </label>
                <input
                  type="text"
                  value={formData.seed}
                  onChange={(e) =>
                    setFormData({ ...formData, seed: e.target.value })
                  }
                  placeholder="Custom seed (numbers only)"
                  className="input w-full"
                />
              </div>
            )}

            {formData.autoSeed && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-blue-300 text-sm">
                Current seed: {formData.seed}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Game Settings */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Game Settings</h2>

            <div>
              <label className="block text-sm font-medium mb-2">
                Loot Amplification ({formData.lootAmplification}x)
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={formData.lootAmplification}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    lootAmplification: parseFloat(e.target.value),
                  })
                }
                className="w-full h-2 bg-dark-700 rounded-full appearance-none cursor-pointer"
              />
              {errors.lootAmplification && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.lootAmplification}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Decay Rate ({(formData.decayRate * 100).toFixed(0)}%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={formData.decayRate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    decayRate: parseFloat(e.target.value),
                  })
                }
                className="w-full h-2 bg-dark-700 rounded-full appearance-none cursor-pointer"
              />
              {errors.decayRate && (
                <p className="text-red-400 text-sm mt-1">{errors.decayRate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Difficulty
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    difficulty: e.target.value as 'Easy' | 'Medium' | 'Hard',
                  })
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
                Max Players ({formData.maxPlayers})
              </label>
              <input
                type="number"
                value={formData.maxPlayers}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxPlayers: parseInt(e.target.value) || 0,
                  })
                }
                min="1"
                max="300"
                className="input w-full"
              />
              {errors.maxPlayers && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.maxPlayers}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Wipe Schedule */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Wipe Schedule</h2>
            <p className="text-gray-400">
              Decide how often your map will reset
            </p>

            <div>
              <label className="block text-sm font-medium mb-2">
                Wipe Frequency
              </label>
              <select
                value={formData.wipeSchedule}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    wipeSchedule: e.target.value as
                      | 'weekly'
                      | 'biweekly'
                      | 'monthly'
                      | 'custom',
                  })
                }
                className="select w-full"
              >
                <option value="weekly">Weekly (Every 7 days)</option>
                <option value="biweekly">Bi-weekly (Every 14 days)</option>
                <option value="monthly">Monthly (Every 30 days)</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {formData.wipeSchedule === 'custom' && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Days Between Wipes
                </label>
                <input
                  type="number"
                  value={formData.customDays || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      customDays: parseInt(e.target.value) || undefined,
                    })
                  }
                  min="1"
                  placeholder="e.g., 10"
                  className="input w-full"
                />
                {errors.customDays && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.customDays}
                  </p>
                )}
              </div>
            )}

            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-sm">
              <p className="text-green-300 font-medium mb-2">Auto-Backup</p>
              <p className="text-green-200/80">
                A backup will be created automatically before each wipe. You can also create manual backups anytime.
              </p>
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Review & Create</h2>

            <div className="space-y-3 bg-dark-700 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Server Name
                  </p>
                  <p className="font-bold">{formData.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Max Players
                  </p>
                  <p className="font-bold">{formData.maxPlayers}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Map Size
                  </p>
                  <p className="font-bold">{formData.mapSize}x{formData.mapSize}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Difficulty
                  </p>
                  <p className="font-bold">{formData.difficulty}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Loot Amplification
                  </p>
                  <p className="font-bold">{formData.lootAmplification}x</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Wipe Schedule
                  </p>
                  <p className="font-bold capitalize">{formData.wipeSchedule}</p>
                </div>
              </div>

              {formData.description && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Description
                  </p>
                  <p className="text-gray-300">{formData.description}</p>
                </div>
              )}
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-sm">
              <p className="text-yellow-300 font-medium mb-1">⏱ Server Creation</p>
              <p className="text-yellow-200/80">
                This will take a few minutes. Your server will automatically start and generate the map.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3 justify-between">
        <button
          onClick={handlePrevStep}
          disabled={step === 1}
          className="btn btn-secondary"
        >
          ← Previous
        </button>

        <button
          onClick={handleNextStep}
          className="btn btn-primary"
        >
          {step === 5 ? '✓ Create Server' : 'Next →'}
        </button>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Create Server"
        message={
          <div>
            <p className="mb-3">Ready to create <strong>{formData.name}</strong>?</p>
            <ul className="text-sm space-y-1 text-gray-300">
              <li>✓ Map will be generated automatically</li>
              <li>✓ Server will start immediately</li>
              <li>✓ Connection info will be provided</li>
            </ul>
          </div>
        }
        confirmText="Create Server"
        onConfirm={handleCreateServer}
        onCancel={() => setShowConfirm(false)}
        isLoading={isSubmitting}
      />
    </div>
  );
}
