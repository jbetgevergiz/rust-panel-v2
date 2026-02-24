import logger from '../utils/logger';
import { query, execute, queryOne } from '../db/db';
import serverManager from './server-manager';
import backupManager from './backup-manager';
import { WipeSchedule, Server } from '../db/schema';

/**
 * Wipe scheduler for automatic server wipes
 */
class WipeScheduler {
  private isRunning: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;

  /**
   * Start the wipe scheduler
   */
  start(): void {
    if (this.isRunning) {
      logger.warn('Wipe scheduler is already running');
      return;
    }

    const intervalMs = parseInt(process.env.WIPE_CHECK_INTERVAL_MS || '300000'); // 5 minutes default

    this.isRunning = true;
    logger.info('Wipe scheduler started', { intervalMs });

    // Run immediately on startup
    this.checkAndExecuteWipes().catch((error) => {
      logger.error('Error in wipe scheduler startup check', { error });
    });

    // Then run at intervals
    this.intervalId = setInterval(() => {
      this.checkAndExecuteWipes().catch((error) => {
        logger.error('Error in wipe scheduler check', { error });
      });
    }, intervalMs);
  }

  /**
   * Stop the wipe scheduler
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
    logger.info('Wipe scheduler stopped');
  }

  /**
   * Check for and execute scheduled wipes
   */
  private async checkAndExecuteWipes(): Promise<void> {
    try {
      const now = new Date().toISOString();

      // Find schedules that need to be triggered
      const schedules = await query<WipeSchedule & { server_id: string }>(
        `SELECT * FROM wipe_schedules 
         WHERE cadence != 'never' AND next_trigger <= ?
         ORDER BY next_trigger`,
        [now]
      );

      logger.debug('Checking wipe schedules', { count: schedules.length, now });

      for (const schedule of schedules) {
        try {
          await this.performWipe(schedule.server_id);
        } catch (error) {
          logger.error('Failed to perform scheduled wipe', {
            serverId: schedule.server_id,
            error,
          });
        }
      }
    } catch (error) {
      logger.error('Error checking wipe schedules', { error });
    }
  }

  /**
   * Perform a wipe on a server
   */
  private async performWipe(serverId: string): Promise<void> {
    const now = new Date().toISOString();

    logger.info('Performing wipe', { serverId, timestamp: now });

    try {
      // Get server and schedule info
      const server = await queryOne<Server>(
        'SELECT * FROM servers WHERE id = ?',
        [serverId]
      );

      const schedule = await queryOne<WipeSchedule>(
        'SELECT * FROM wipe_schedules WHERE server_id = ?',
        [serverId]
      );

      if (!server || !schedule) {
        throw new Error('Server or schedule not found');
      }

      // Create backup before wipe if enabled
      if (process.env.AUTO_BACKUP_BEFORE_WIPE !== 'false') {
        logger.info('Creating pre-wipe backup', { serverId });
        try {
          await backupManager.createBackup(serverId, 'Automatic pre-wipe backup');
        } catch (error) {
          logger.error('Failed to create pre-wipe backup', { serverId, error });
          // Don't fail the wipe if backup fails
        }
      }

      // Stop the server
      logger.info('Stopping server for wipe', { serverId });
      await serverManager.stopServer(serverId);

      // Delete world files (regenerate map on start)
      const worldPath = `/root/.openclaw/workspace/rust-panel-v2/backend/data/rust-servers/server-${serverId}/world`;
      const fs = await import('fs');
      if (fs.existsSync(worldPath)) {
        fs.rmSync(worldPath, { recursive: true });
        logger.info('World files deleted', { serverId, worldPath });
      }

      // Calculate next wipe time
      const nextWipe = this.calculateNextWipe(schedule.cadence);

      // Update schedule
      await execute(
        `UPDATE wipe_schedules 
         SET last_triggered = ?, next_trigger = ?
         WHERE server_id = ?`,
        [now, nextWipe, serverId]
      );

      // Update server record
      await execute(
        `UPDATE servers 
         SET last_wipe_at = ?, next_wipe_at = ?
         WHERE id = ?`,
        [now, nextWipe, serverId]
      );

      // Start server again
      logger.info('Restarting server after wipe', { serverId });
      await serverManager.startServer(serverId);

      logger.info('Wipe completed successfully', {
        serverId,
        wipeTime: now,
        nextWipe,
      });
    } catch (error) {
      logger.error('Wipe failed', { serverId, error });
      // Mark server as error state
      await execute(
        'UPDATE servers SET status = ? WHERE id = ?',
        ['error', serverId]
      );
      throw error;
    }
  }

  /**
   * Perform manual wipe with confirmation
   */
  async manualWipe(serverId: string, confirmed: boolean = false): Promise<{
    wipeTime: string;
    nextWipe: string;
    backupCreated: boolean;
  }> {
    if (!confirmed) {
      throw new Error('Wipe must be confirmed. Set confirmed: true');
    }

    const server = await serverManager.getServer(serverId);

    if (server.status === 'running') {
      throw new Error(
        'Cannot wipe while server is running. Stop the server first or confirm with running=true'
      );
    }

    const wipeTime = new Date().toISOString();
    let backupCreated = false;

    try {
      // Create backup
      if (process.env.AUTO_BACKUP_BEFORE_WIPE !== 'false') {
        try {
          await backupManager.createBackup(serverId, 'Manual wipe backup');
          backupCreated = true;
        } catch (error) {
          logger.warn('Failed to create backup for manual wipe', { serverId, error });
        }
      }

      // Delete world files
      const fs = await import('fs');
      const worldPath = `/root/.openclaw/workspace/rust-panel-v2/backend/data/rust-servers/server-${serverId}/world`;
      if (fs.existsSync(worldPath)) {
        fs.rmSync(worldPath, { recursive: true });
      }

      // Get schedule for next wipe calculation
      const schedule = await queryOne<WipeSchedule>(
        'SELECT * FROM wipe_schedules WHERE server_id = ?',
        [serverId]
      );

      const nextWipe = schedule
        ? this.calculateNextWipe(schedule.cadence)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      // Update database
      await execute(
        `UPDATE servers 
         SET last_wipe_at = ?, next_wipe_at = ?
         WHERE id = ?`,
        [wipeTime, nextWipe, serverId]
      );

      if (schedule) {
        await execute(
          `UPDATE wipe_schedules 
           SET last_triggered = ?, next_trigger = ?
           WHERE server_id = ?`,
          [wipeTime, nextWipe, serverId]
        );
      }

      logger.info('Manual wipe completed', {
        serverId,
        wipeTime,
        nextWipe,
        backupCreated,
      });

      return { wipeTime, nextWipe, backupCreated };
    } catch (error) {
      logger.error('Manual wipe failed', { serverId, error });
      throw error;
    }
  }

  /**
   * Get wipe schedule for a server
   */
  async getWipeSchedule(
    serverId: string
  ): Promise<{
    cadence: string;
    lastTriggered: string | null;
    nextTrigger: string;
  }> {
    const schedule = await queryOne<WipeSchedule>(
      'SELECT * FROM wipe_schedules WHERE server_id = ?',
      [serverId]
    );

    if (!schedule) {
      throw new Error('Wipe schedule not found for server');
    }

    return {
      cadence: schedule.cadence,
      lastTriggered: schedule.last_triggered,
      nextTrigger: schedule.next_trigger,
    };
  }

  /**
   * Update wipe schedule cadence
   */
  async updateWipeSchedule(
    serverId: string,
    cadence: 'weekly' | 'biweekly' | 'monthly' | 'never'
  ): Promise<string> {
    // Verify server exists
    await serverManager.getServer(serverId);

    const nextTrigger = this.calculateNextWipe(cadence);

    await execute(
      'UPDATE wipe_schedules SET cadence = ?, next_trigger = ? WHERE server_id = ?',
      [cadence, nextTrigger, serverId]
    );

    logger.info('Wipe schedule updated', { serverId, cadence, nextTrigger });

    return nextTrigger;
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

export default new WipeScheduler();
