/**
 * Database schema definitions
 */

export interface Server {
  id: string;
  name: string;
  port: number;
  seed: number | null;
  status: 'running' | 'stopped' | 'stopping' | 'starting' | 'error';
  process_id: number | null;
  created_at: string;
  last_wipe_at: string | null;
  next_wipe_at: string | null;
  uptime_seconds: number;
}

export interface ServerConfig {
  id: string;
  server_id: string;
  map_size: number;
  loot_amp: number;
  decay_rate: number;
  difficulty: 'easy' | 'medium' | 'hard';
  max_players: number;
  world_size: number;
  radiation_scale: number;
  updated_at: string;
}

export interface WipeSchedule {
  id: string;
  server_id: string;
  cadence: 'weekly' | 'biweekly' | 'monthly' | 'never';
  last_triggered: string | null;
  next_trigger: string;
}

export interface Backup {
  id: string;
  server_id: string;
  backup_path: string;
  timestamp: string;
  size_bytes: number;
  reason: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface ServerStats {
  id: string;
  server_id: string;
  cpu_usage: number;
  ram_usage: number;
  player_count: number;
  uptime: number;
  timestamp: string;
}

export const SQL_SCHEMA = `
-- Servers table
CREATE TABLE IF NOT EXISTS servers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  port INTEGER NOT NULL UNIQUE,
  seed INTEGER,
  status TEXT NOT NULL DEFAULT 'stopped',
  process_id INTEGER,
  created_at TEXT NOT NULL,
  last_wipe_at TEXT,
  next_wipe_at TEXT,
  uptime_seconds INTEGER DEFAULT 0
);

-- Server configuration
CREATE TABLE IF NOT EXISTS server_configs (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL UNIQUE,
  map_size INTEGER NOT NULL DEFAULT 3500,
  loot_amp REAL NOT NULL DEFAULT 1,
  decay_rate REAL NOT NULL DEFAULT 1,
  difficulty TEXT NOT NULL DEFAULT 'medium',
  max_players INTEGER NOT NULL DEFAULT 100,
  world_size INTEGER NOT NULL DEFAULT 3500,
  radiation_scale REAL NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);

-- Wipe schedules
CREATE TABLE IF NOT EXISTS wipe_schedules (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL UNIQUE,
  cadence TEXT NOT NULL DEFAULT 'weekly',
  last_triggered TEXT,
  next_trigger TEXT NOT NULL,
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);

-- Backups
CREATE TABLE IF NOT EXISTS backups (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  backup_path TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);

-- Server statistics
CREATE TABLE IF NOT EXISTS server_stats (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  cpu_usage REAL NOT NULL,
  ram_usage REAL NOT NULL,
  player_count INTEGER DEFAULT 0,
  uptime INTEGER DEFAULT 0,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_servers_status ON servers(status);
CREATE INDEX IF NOT EXISTS idx_wipe_schedules_next_trigger ON wipe_schedules(next_trigger);
CREATE INDEX IF NOT EXISTS idx_backups_server_id ON backups(server_id);
CREATE INDEX IF NOT EXISTS idx_server_stats_server_id_timestamp ON server_stats(server_id, timestamp DESC);
`;
