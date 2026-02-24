import { spawn, ChildProcess, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import logger from '../utils/logger';
import { query, execute, queryOne, transaction } from '../db/db';
import { Server, ServerConfig } from '../db/schema';
import { NotFoundError, ProcessError, ValidationError } from '../utils/errors';
import portManager from './port-manager';
import steamcmdClient from '../steamcmd/steamcmd-client';
import RCONClient from './rcon-client';

/**
 * Server manager for handling server lifecycle
 */
class ServerManager {
  private basePath: string;
  private activeProcesses: Map<string, ChildProcess> = new Map();
  private rconPassword: string = 'mypassword'; // Should be configurable

  constructor() {
    this.basePath = process.env.SERVERS_BASE_PATH || '/data/rust-servers';
  }

  /**
   * Create a new server instance
   */
  async createServer(
    name: string,
    config: {
      map_size: number;
      loot_amp: number;
      decay_rate: number;
      difficulty: 'easy' | 'medium' | 'hard';
      max_players: number;
      world_size: number;
      radiation_scale: number;
      seed?: number;
      wipe_cadence?: 'weekly' | 'biweekly' | 'monthly' | 'never';
    }
  ): Promise<Server & { config: ServerConfig }> {
    const serverId = randomUUID();
    const serverPath = path.join(this.basePath, `server-${serverId}`);
    const now = new Date().toISOString();

    try {
      return await transaction(async () => {
        // Assign port
        const port = await portManager.assignPort(serverId);

        // Create server directory
        fs.mkdirSync(serverPath, { recursive: true });
        fs.mkdirSync(path.join(serverPath, 'cfg'), { recursive: true });

        // Generate seed if not provided
        const seed = config.seed || Math.floor(Math.random() * 2147483647);

        // Write server configuration files
        this.writeServerConfig(serverPath, {
          name,
          port,
          seed,
          maxPlayers: config.max_players,
          worldSize: config.world_size,
          lootAmount: config.loot_amp,
          decayRate: config.decay_rate,
          difficulty: config.difficulty,
          radiationScale: config.radiation_scale,
        });

        // Download Rust server if not exists
        if (!steamcmdClient.isServerInstalled(serverPath)) {
          await steamcmdClient.downloadServer(serverId, serverPath);
        }

        // Generate map
        await this.generateMap(serverPath, seed, config.world_size);

        // Insert into database
        const serverId_str = serverId;
        await execute(
          `INSERT INTO servers (id, name, port, seed, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [serverId_str, name, port, seed, 'stopped', now]
        );

        // Insert server config
        const configId = randomUUID();
        await execute(
          `INSERT INTO server_configs 
           (id, server_id, map_size, loot_amp, decay_rate, difficulty, max_players, world_size, radiation_scale, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            configId,
            serverId_str,
            config.map_size,
            config.loot_amp,
            config.decay_rate,
            config.difficulty,
            config.max_players,
            config.world_size,
            config.radiation_scale,
            now,
          ]
        );

        // Create wipe schedule
        const wipeId = randomUUID();
        const nextWipe = this.calculateNextWipe(config.wipe_cadence || 'weekly');
        await execute(
          `INSERT INTO wipe_schedules (id, server_id, cadence, next_trigger)
           VALUES (?, ?, ?, ?)`,
          [wipeId, serverId_str, config.wipe_cadence || 'weekly', nextWipe]
        );

        logger.info('Server created', { serverId: serverId_str, name, port });

        // Return server object
        const server = await queryOne<Server>(
          'SELECT * FROM servers WHERE id = ?',
          [serverId_str]
        );

        const serverConfig = await queryOne<ServerConfig>(
          'SELECT * FROM server_configs WHERE server_id = ?',
          [serverId_str]
        );

        if (!server || !serverConfig) {
          throw new Error('Failed to retrieve created server');
        }

        return { ...server, config: serverConfig };
      });
    } catch (error) {
      // Cleanup on failure
      if (fs.existsSync(serverPath)) {
        fs.rmSync(serverPath, { recursive: true });
      }
      logger.error('Failed to create server', { name, error });
      throw error;
    }
  }

  /**
   * Start a server instance
   */
  async startServer(serverId: string): Promise<{ pid: number; port: number }> {
    const server = await this.getServer(serverId);

    if (server.status === 'running' || server.status === 'starting') {
      throw new ValidationError('Server is already running or starting');
    }

    const serverPath = path.join(this.basePath, `server-${serverId}`);

    try {
      // Update status to starting
      await execute('UPDATE servers SET status = ? WHERE id = ?', ['starting', serverId]);

      // Check port availability
      if (!portManager.isPortAvailable(server.port)) {
        throw new ValidationError('Port is in use', { port: server.port });
      }

      // Spawn server process
      const process = this.spawnServerProcess(serverPath, server.port);

      // Track process
      this.activeProcesses.set(serverId, process);

      // Update database with PID
      await execute(
        'UPDATE servers SET status = ?, process_id = ? WHERE id = ?',
        ['running', process.pid || 0, serverId]
      );

      logger.info('Server started', { serverId, pid: process.pid, port: server.port });

      return { pid: process.pid || 0, port: server.port };
    } catch (error) {
      await execute('UPDATE servers SET status = ? WHERE id = ?', ['error', serverId]);
      logger.error('Failed to start server', { serverId, error });
      throw error instanceof ProcessError ? error : new ProcessError('Failed to start server', { error });
    }
  }

  /**
   * Stop a server instance
   */
  async stopServer(serverId: string): Promise<void> {
    const server = await this.getServer(serverId);

    if (server.status === 'stopped' || server.status === 'stopping') {
      return;
    }

    try {
      await execute('UPDATE servers SET status = ? WHERE id = ?', ['stopping', serverId]);

      // Try graceful shutdown via RCON
      try {
        const rcon = new RCONClient('127.0.0.1', server.port, this.rconPassword);
        await rcon.quit();
      } catch (error) {
        logger.warn('RCON quit failed, force killing process', { serverId, error });
      }

      // Kill process if still running
      if (server.process_id) {
        try {
          process.kill(server.process_id, 'SIGTERM');
        } catch (error) {
          logger.warn('Failed to kill process', { pid: server.process_id });
        }
      }

      // Remove from active processes
      this.activeProcesses.delete(serverId);

      // Update database
      await execute(
        'UPDATE servers SET status = ?, process_id = NULL WHERE id = ?',
        ['stopped', serverId]
      );

      logger.info('Server stopped', { serverId });
    } catch (error) {
      logger.error('Error stopping server', { serverId, error });
      throw error;
    }
  }

  /**
   * Restart a server
   */
  async restartServer(serverId: string): Promise<{ pid: number; port: number }> {
    await this.stopServer(serverId);

    // Wait a moment for clean shutdown
    await new Promise((resolve) => setTimeout(resolve, 2000));

    return this.startServer(serverId);
  }

  /**
   * Delete a server
   */
  async deleteServer(serverId: string): Promise<void> {
    const server = await this.getServer(serverId);

    try {
      // Stop if running
      if (server.status === 'running') {
        await this.stopServer(serverId);
      }

      const serverPath = path.join(this.basePath, `server-${serverId}`);

      // Delete directory
      if (fs.existsSync(serverPath)) {
        fs.rmSync(serverPath, { recursive: true });
      }

      // Delete from database (cascade will handle related records)
      await execute('DELETE FROM servers WHERE id = ?', [serverId]);

      logger.info('Server deleted', { serverId });
    } catch (error) {
      logger.error('Failed to delete server', { serverId, error });
      throw error;
    }
  }

  /**
   * Get server details
   */
  async getServer(serverId: string): Promise<Server> {
    const server = await queryOne<Server>('SELECT * FROM servers WHERE id = ?', [serverId]);

    if (!server) {
      throw new NotFoundError('Server', serverId);
    }

    return server;
  }

  /**
   * Get all servers
   */
  async getAllServers(): Promise<Server[]> {
    return query<Server>('SELECT * FROM servers ORDER BY created_at');
  }

  /**
   * Get server status
   */
  async getServerStatus(
    serverId: string
  ): Promise<{
    status: string;
    pid: number | null;
    port: number;
    uptime: number;
    playerCount: number;
  }> {
    const server = await this.getServer(serverId);

    let playerCount = 0;

    // Try to get player count from RCON
    if (server.status === 'running') {
      try {
        const rcon = new RCONClient('127.0.0.1', server.port, this.rconPassword);
        const statusOutput = await rcon.getStatus();
        // Parse player count from status output (format varies by Rust version)
        const match = statusOutput.match(/players (\d+)/i);
        playerCount = match ? parseInt(match[1], 10) : 0;
      } catch (error) {
        logger.warn('Failed to get player count via RCON', { serverId });
      }
    }

    return {
      status: server.status,
      pid: server.process_id,
      port: server.port,
      uptime: server.uptime_seconds,
      playerCount,
    };
  }

  /**
   * Write server configuration file
   */
  private writeServerConfig(
    serverPath: string,
    config: {
      name: string;
      port: number;
      seed: number;
      maxPlayers: number;
      worldSize: number;
      lootAmount: number;
      decayRate: number;
      difficulty: string;
      radiationScale: number;
    }
  ): void {
    const configPath = path.join(serverPath, 'server.cfg');

    const configContent = `
// Rust Server Configuration - Generated by Lifecycle Manager
hostname "${config.name}"
description "Managed by Rust Server Lifecycle Manager"
port ${config.port}
server.seed ${config.seed}
server.worldsize ${config.worldSize}
server.maxplayers ${config.maxPlayers}
server.levelurl "http://files.facepunch.com/rust/procedural_maps/full/procedural_map_${config.worldSize}_${config.seed}.map"

// Gameplay settings
server.difficulty ${config.difficulty}
server.radiation_scale ${config.radiationScale}
server.loot.amount.multiplier ${config.lootAmount}
decay_scale ${config.decayRate}

// RCON
rcon.enabled 1
rcon.ip 0.0.0.0
rcon.port ${config.port + 1}
rcon.password "${this.rconPassword}"

// Performance
perf_maxnetbuffers 256
perf_maxnetqueuesize 2048

// Anti-cheat
anticheat_enabled 1
    `;

    fs.writeFileSync(configPath, configContent.trim());

    // Write seed file
    const seedPath = path.join(serverPath, 'world.seed');
    fs.writeFileSync(seedPath, config.seed.toString());

    logger.debug('Server configuration written', { serverPath, configPath });
  }

  /**
   * Generate map for server
   */
  private async generateMap(
    serverPath: string,
    seed: number,
    worldSize: number
  ): Promise<void> {
    logger.info('Generating map', { serverPath, seed, worldSize });

    try {
      const exePath = process.platform === 'win32'
        ? path.join(serverPath, 'RustDedicated.exe')
        : path.join(serverPath, 'RustDedicated');

      const cmd = `"${exePath}" -batchmode +server.seed ${seed} +server.worldsize ${worldSize} +server.proceduralapigenonly --logfile=-`;

      execSync(cmd, {
        cwd: serverPath,
        stdio: 'inherit',
        timeout: 300000, // 5 minutes
      });

      logger.info('Map generated successfully', { serverPath, seed, worldSize });
    } catch (error) {
      logger.error('Failed to generate map', { serverPath, error });
      throw new ProcessError('Failed to generate map', { seed, worldSize, error: String(error) });
    }
  }

  /**
   * Spawn server process
   */
  private spawnServerProcess(serverPath: string, port: number): ChildProcess {
    const exePath = process.platform === 'win32'
      ? path.join(serverPath, 'RustDedicated.exe')
      : path.join(serverPath, 'RustDedicated');

    const configPath = path.join(serverPath, 'server.cfg');

    const args = [
      '-batchmode',
      '+server.cfg',
      configPath,
      '+server.port',
      port.toString(),
      '--logfile=-',
    ];

    logger.debug('Spawning server process', { exePath, args });

    const process = spawn(exePath, args, {
      cwd: serverPath,
      detached: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    // Handle process output
    process.stdout?.on('data', (data) => {
      logger.debug(`[Server PID ${process.pid}] ${data.toString().trim()}`);
    });

    process.stderr?.on('data', (data) => {
      logger.warn(`[Server PID ${process.pid}] ${data.toString().trim()}`);
    });

    process.on('exit', (code, signal) => {
      logger.warn('Server process exited', { pid: process.pid, code, signal });
      this.activeProcesses.delete(String(process.pid));
    });

    return process;
  }

  /**
   * Calculate next wipe time based on cadence
   */
  private calculateNextWipe(cadence: string): string {
    const now = new Date();
    const next = new Date(now);

    switch (cadence) {
      case 'weekly':
        // Next Thursday
        next.setDate(next.getDate() + ((4 + 7 - next.getDay()) % 7 || 7));
        break;
      case 'biweekly':
        // Two weeks from now
        next.setDate(next.getDate() + 14);
        break;
      case 'monthly':
        // First of next month
        next.setMonth(next.getMonth() + 1);
        next.setDate(1);
        break;
      case 'never':
      default:
        // One year from now
        next.setFullYear(next.getFullYear() + 1);
    }

    next.setHours(18, 0, 0, 0); // 6 PM UTC
    return next.toISOString();
  }
}

export default new ServerManager();
