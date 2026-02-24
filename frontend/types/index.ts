// Server Types
export interface Server {
  id: string;
  name: string;
  description?: string;
  status: 'running' | 'stopped' | 'creating' | 'error';
  port: number;
  queryPort: number;
  rconPort: number;
  rconPassword: string;
  mapSize: number;
  seed: string;
  players: number;
  maxPlayers: number;
  fps: number;
  uptime: number;
  cpu: number;
  ram: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServerStats {
  serverId: string;
  cpu: number;
  ram: number;
  fps: number;
  players: number;
  timestamp: string;
}

export interface ServerConfig {
  mapSize: number;
  seed: string;
  lootAmplification: number;
  decayRate: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  maxPlayers: number;
  description: string;
}

export interface Player {
  steamId: string;
  name: string;
  level: number;
  health: number;
  x: number;
  y: number;
  z: number;
  connectedAt: string;
}

export interface Wipe {
  id: string;
  serverId: string;
  wipedAt: string;
  reason: string;
  mapSeed: string;
}

export interface WipeSchedule {
  id: string;
  serverId: string;
  cadence: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  nextWipeDate: string;
  customDays?: number;
}

export interface Backup {
  id: string;
  serverId: string;
  size: number;
  createdAt: string;
  reason: 'manual' | 'pre-wipe' | 'auto';
  description?: string;
}

export interface CreateServerRequest {
  name: string;
  description?: string;
  mapSize: number;
  seed?: string;
  lootAmplification: number;
  decayRate: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  maxPlayers: number;
  wipeSchedule: {
    cadence: 'weekly' | 'biweekly' | 'monthly' | 'custom';
    customDays?: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ChartDataPoint {
  timestamp: string;
  cpu: number;
  ram: number;
  players: number;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}
