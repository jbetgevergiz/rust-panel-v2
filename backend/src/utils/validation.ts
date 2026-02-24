import { z } from 'zod';

/**
 * Validation schemas for API requests
 */

export const createServerSchema = z.object({
  name: z.string().min(1).max(100),
  map_size: z.number().int().min(1000).max(4000).default(3500),
  loot_amp: z.number().min(0.1).max(10).default(1),
  decay_rate: z.number().min(0).max(2).default(1),
  seed: z.number().int().optional(),
  wipe_cadence: z.enum(['weekly', 'biweekly', 'monthly', 'never']).default('weekly'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  max_players: z.number().int().min(1).max(500).default(100),
  world_size: z.number().int().min(1000).max(6000).default(3500),
  radiation_scale: z.number().min(0.1).max(5).default(1),
});

export const updateServerConfigSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  map_size: z.number().int().min(1000).max(4000).optional(),
  loot_amp: z.number().min(0.1).max(10).optional(),
  decay_rate: z.number().min(0).max(2).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  max_players: z.number().int().min(1).max(500).optional(),
  world_size: z.number().int().min(1000).max(6000).optional(),
  radiation_scale: z.number().min(0.1).max(5).optional(),
});

export const updateWipeScheduleSchema = z.object({
  cadence: z.enum(['weekly', 'biweekly', 'monthly', 'never']),
});

export const manualWipeSchema = z.object({
  confirmed: z.boolean().default(false),
  reason: z.string().optional(),
});

export const manualBackupSchema = z.object({
  reason: z.string().optional(),
});

export const rconCommandSchema = z.object({
  command: z.string().min(1).max(500),
});

export const playerActionSchema = z.object({
  reason: z.string().optional(),
});

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type UpdateServerConfigInput = z.infer<typeof updateServerConfigSchema>;
export type UpdateWipeScheduleInput = z.infer<typeof updateWipeScheduleSchema>;
export type ManualWipeInput = z.infer<typeof manualWipeSchema>;
export type ManualBackupInput = z.infer<typeof manualBackupSchema>;
export type RCONCommandInput = z.infer<typeof rconCommandSchema>;
export type PlayerActionInput = z.infer<typeof playerActionSchema>;
