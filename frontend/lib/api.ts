import axios, { AxiosInstance } from 'axios';
import {
  Server,
  CreateServerRequest,
  Player,
  Backup,
  WipeSchedule,
  Wipe,
  ServerStats,
  ServerConfig,
  ApiResponse,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Servers
  async getServers(): Promise<ApiResponse<Server[]>> {
    const res = await this.client.get('/servers');
    return res.data;
  }

  async getServer(id: string): Promise<ApiResponse<Server>> {
    const res = await this.client.get(`/servers/${id}`);
    return res.data;
  }

  async createServer(data: CreateServerRequest): Promise<ApiResponse<Server>> {
    const res = await this.client.post('/servers', data);
    return res.data;
  }

  async deleteServer(id: string): Promise<ApiResponse<void>> {
    const res = await this.client.delete(`/servers/${id}`);
    return res.data;
  }

  // Server Control
  async startServer(id: string): Promise<ApiResponse<Server>> {
    const res = await this.client.post(`/servers/${id}/start`);
    return res.data;
  }

  async stopServer(id: string): Promise<ApiResponse<Server>> {
    const res = await this.client.post(`/servers/${id}/stop`);
    return res.data;
  }

  async restartServer(id: string): Promise<ApiResponse<Server>> {
    const res = await this.client.post(`/servers/${id}/restart`);
    return res.data;
  }

  // Server Config
  async getServerConfig(id: string): Promise<ApiResponse<ServerConfig>> {
    const res = await this.client.get(`/servers/${id}/config`);
    return res.data;
  }

  async updateServerConfig(
    id: string,
    config: Partial<ServerConfig>
  ): Promise<ApiResponse<ServerConfig>> {
    const res = await this.client.put(`/servers/${id}/config`, config);
    return res.data;
  }

  // Server Stats
  async getServerStats(
    id: string,
    hours?: number
  ): Promise<ApiResponse<ServerStats[]>> {
    const params = hours ? { hours } : {};
    const res = await this.client.get(`/servers/${id}/stats`, { params });
    return res.data;
  }

  // Players
  async getPlayers(id: string): Promise<ApiResponse<Player[]>> {
    const res = await this.client.get(`/servers/${id}/players`);
    return res.data;
  }

  async kickPlayer(
    serverId: string,
    steamId: string,
    reason?: string
  ): Promise<ApiResponse<void>> {
    const res = await this.client.post(
      `/servers/${serverId}/players/${steamId}/kick`,
      { reason }
    );
    return res.data;
  }

  async banPlayer(
    serverId: string,
    steamId: string,
    reason?: string
  ): Promise<ApiResponse<void>> {
    const res = await this.client.post(
      `/servers/${serverId}/players/${steamId}/ban`,
      { reason }
    );
    return res.data;
  }

  // Wipes
  async getWipeSchedule(id: string): Promise<ApiResponse<WipeSchedule>> {
    const res = await this.client.get(`/servers/${id}/wipe-schedule`);
    return res.data;
  }

  async updateWipeSchedule(
    id: string,
    schedule: Partial<WipeSchedule>
  ): Promise<ApiResponse<WipeSchedule>> {
    const res = await this.client.put(
      `/servers/${id}/wipe-schedule`,
      schedule
    );
    return res.data;
  }

  async manualWipe(id: string): Promise<ApiResponse<Wipe>> {
    const res = await this.client.post(`/servers/${id}/wipe`);
    return res.data;
  }

  async getWipeHistory(id: string): Promise<ApiResponse<Wipe[]>> {
    const res = await this.client.get(`/servers/${id}/wipes`);
    return res.data;
  }

  // Backups
  async getBackups(id: string): Promise<ApiResponse<Backup[]>> {
    const res = await this.client.get(`/servers/${id}/backups`);
    return res.data;
  }

  async createBackup(id: string, reason?: string): Promise<ApiResponse<Backup>> {
    const res = await this.client.post(`/servers/${id}/backups`, { reason });
    return res.data;
  }

  async restoreBackup(
    serverId: string,
    backupId: string
  ): Promise<ApiResponse<void>> {
    const res = await this.client.post(
      `/servers/${serverId}/backups/${backupId}/restore`
    );
    return res.data;
  }

  async deleteBackup(
    serverId: string,
    backupId: string
  ): Promise<ApiResponse<void>> {
    const res = await this.client.delete(
      `/servers/${serverId}/backups/${backupId}`
    );
    return res.data;
  }

  // Console / RCON
  async executeCommand(
    id: string,
    command: string
  ): Promise<ApiResponse<string>> {
    const res = await this.client.post(`/servers/${id}/console`, { command });
    return res.data;
  }
}

export const apiClient = new ApiClient();
