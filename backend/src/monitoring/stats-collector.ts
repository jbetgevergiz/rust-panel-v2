import si from 'systeminformation';
import { randomUUID } from 'crypto';
import logger from '../utils/logger';
import { query, execute, queryOne } from '../db/db';
import { Server, ServerStats } from '../db/schema';
import RCONClient from '../servers/rcon-client';

/**
 * System monitoring and statistics collector
 */
class StatsCollector {
  private isRunning: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;
  private rconPassword: string = 'mypassword';

  /**
   * Start the stats collector
   */
  start(): void {
    if (this.isRunning) {
      logger.warn('Stats collector is already running');
      return;
    }

    const intervalMs = parseInt(process.env.MONITORING_INTERVAL_MS || '300000'); // 5 minutes default

    this.isRunning = true;
    logger.info('Stats collector started', { intervalMs });

    // Run immediately on startup
    this.collectAllStats().catch((error) => {
      logger.error('Error in stats collector startup', { error });
    });

    // Then run at intervals
    this.intervalId = setInterval(() => {
      this.collectAllStats().catch((error) => {
        logger.error('Error in stats collector check', { error });
      });
    }, intervalMs);
  }

  /**
   * Stop the stats collector
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.isRunning = false;
    logger.info('Stats collector stopped');
  }

  /**
   * Collect stats for all running servers
   */
  private async collectAllStats(): Promise<void> {
    try {
      const servers = await query<Server>(
        "SELECT * FROM servers WHERE status = 'running'"
      );

      logger.debug('Collecting stats for servers', { count: servers.length });

      for (const server of servers) {
        try {
          await this.collectStats(server.id);
        } catch (error) {
          logger.warn('Failed to collect stats for server', {
            serverId: server.id,
            error,
          });
        }
      }

      // Clean up old stats (keep only last 24 hours)
      await this.cleanupOldStats();
    } catch (error) {
      logger.error('Error collecting stats', { error });
    }
  }

  /**
   * Collect stats for a specific server
   */
  async collectStats(serverId: string): Promise<ServerStats> {
    const id = randomUUID();
    const timestamp = new Date().toISOString();

    try {
      const server = await queryOne<Server>(
        'SELECT * FROM servers WHERE id = ?',
        [serverId]
      );

      if (!server) {
        throw new Error('Server not found');
      }

      // Get CPU and RAM usage for the specific process
      const { cpuUsage, ramUsage } = await this.getProcessMetrics(
        server.process_id || 0
      );

      // Get player count and other stats from RCON
      let playerCount = 0;
      let uptime = server.uptime_seconds || 0;

      if (server.status === 'running' && server.process_id) {
        try {
          const rcon = new RCONClient('127.0.0.1', server.port, this.rconPassword);
          const statusOutput = await rcon.getStatus();

          // Parse player count from status
          const playerMatch = statusOutput.match(/players (\d+)/i);
          playerCount = playerMatch ? parseInt(playerMatch[1], 10) : 0;

          // Calculate uptime from process start time
          const now = Math.floor(Date.now() / 1000);
          // Simplified: could also track start time in DB
          uptime = server.uptime_seconds || Math.floor((Date.now() - new Date(server.created_at).getTime()) / 1000);
        } catch (error) {
          logger.warn('Failed to get RCON stats for server', { serverId, error });
        }
      }

      // Insert stats into database
      await execute(
        `INSERT INTO server_stats (id, server_id, cpu_usage, ram_usage, player_count, uptime, timestamp)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, serverId, cpuUsage, ramUsage, playerCount, uptime, timestamp]
      );

      logger.debug('Stats collected', {
        serverId,
        cpuUsage: `${cpuUsage.toFixed(2)}%`,
        ramUsage: `${ramUsage.toFixed(2)}MB`,
        playerCount,
        uptime,
      });

      return {
        id,
        server_id: serverId,
        cpu_usage: cpuUsage,
        ram_usage: ramUsage,
        player_count: playerCount,
        uptime,
        timestamp,
      };
    } catch (error) {
      logger.error('Failed to collect stats', { serverId, error });
      throw error;
    }
  }

  /**
   * Get CPU and RAM metrics for a process
   */
  private async getProcessMetrics(
    pid: number
  ): Promise<{ cpuUsage: number; ramUsage: number }> {
    try {
      if (pid <= 0) {
        return { cpuUsage: 0, ramUsage: 0 };
      }

      // Get system stats
      const processes = await si.processes();
      const process = processes.list.find((p) => p.pid === pid);

      if (!process) {
        return { cpuUsage: 0, ramUsage: 0 };
      }

      // CPU usage is in % of total system
      const cpuUsage = process.cpu || 0;

      // Memory is in MB
      const ramUsage = (process.memRss || 0) / 1024 / 1024;

      return { cpuUsage, ramUsage };
    } catch (error) {
      logger.warn('Failed to get process metrics', { pid, error });
      return { cpuUsage: 0, ramUsage: 0 };
    }
  }

  /**
   * Get historical stats for a server
   */
  async getStats(serverId: string, hoursBack: number = 24): Promise<ServerStats[]> {
    const hoursAgo = new Date();
    hoursAgo.setHours(hoursAgo.getHours() - hoursBack);

    return query<ServerStats>(
      `SELECT * FROM server_stats 
       WHERE server_id = ? AND timestamp >= ?
       ORDER BY timestamp DESC`,
      [serverId, hoursAgo.toISOString()]
    );
  }

  /**
   * Get real-time stats for a server
   */
  async getRealtimeStats(serverId: string): Promise<ServerStats | null> {
    return queryOne<ServerStats>(
      `SELECT * FROM server_stats 
       WHERE server_id = ?
       ORDER BY timestamp DESC
       LIMIT 1`,
      [serverId]
    );
  }

  /**
   * Get stats summary for a server
   */
  async getStatsSummary(serverId: string, hoursBack: number = 24): Promise<{
    avgCpuUsage: number;
    avgRamUsage: number;
    maxPlayerCount: number;
    sampleCount: number;
  }> {
    const hoursAgo = new Date();
    hoursAgo.setHours(hoursAgo.getHours() - hoursBack);

    const result = await queryOne<{
      avg_cpu: number;
      avg_ram: number;
      max_players: number;
      count: number;
    }>(
      `SELECT 
        AVG(cpu_usage) as avg_cpu,
        AVG(ram_usage) as avg_ram,
        MAX(player_count) as max_players,
        COUNT(*) as count
       FROM server_stats 
       WHERE server_id = ? AND timestamp >= ?`,
      [serverId, hoursAgo.toISOString()]
    );

    if (!result) {
      return {
        avgCpuUsage: 0,
        avgRamUsage: 0,
        maxPlayerCount: 0,
        sampleCount: 0,
      };
    }

    return {
      avgCpuUsage: result.avg_cpu || 0,
      avgRamUsage: result.avg_ram || 0,
      maxPlayerCount: result.max_players || 0,
      sampleCount: result.count || 0,
    };
  }

  /**
   * Clean up old statistics (keep only 3 days by default)
   */
  private async cleanupOldStats(): Promise<void> {
    try {
      const retentionDays = parseInt(process.env.STATS_RETENTION_DAYS || '3');
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const result = await execute(
        'DELETE FROM server_stats WHERE timestamp < ?',
        [cutoffDate.toISOString()]
      );

      if (result.changes > 0) {
        logger.debug('Cleaned up old stats', { deletedRecords: result.changes });
      }
    } catch (error) {
      logger.warn('Failed to cleanup old stats', { error });
    }
  }
}

export default new StatsCollector();
