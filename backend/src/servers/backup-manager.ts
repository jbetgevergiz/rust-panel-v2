import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { randomUUID } from 'crypto';
import logger from '../utils/logger';
import { query, execute, queryOne } from '../db/db';
import { Backup } from '../db/schema';
import { NotFoundError, ProcessError } from '../utils/errors';

/**
 * Backup manager for server world backups
 */
class BackupManager {
  private basePath: string;
  private backupsPath: string;

  constructor() {
    this.basePath = process.env.SERVERS_BASE_PATH || '/data/rust-servers';
    this.backupsPath = path.join(this.basePath, 'backups');
  }

  /**
   * Create a backup of a server
   */
  async createBackup(serverId: string, reason: string = 'Manual backup'): Promise<Backup> {
    const backupId = randomUUID();
    const timestamp = new Date().toISOString();
    const serverPath = path.join(this.basePath, `server-${serverId}`);
    const worldPath = path.join(serverPath, 'world');

    // Create backups directory if it doesn't exist
    if (!fs.existsSync(this.backupsPath)) {
      fs.mkdirSync(this.backupsPath, { recursive: true });
    }

    const backupPath = path.join(
      this.backupsPath,
      `${serverId}-${backupId}-${Date.now()}.tar.gz`
    );

    try {
      // Check if world exists
      if (!fs.existsSync(worldPath)) {
        logger.warn('World path does not exist, skipping backup', { serverId, worldPath });
        // Return empty backup record
        return {
          id: backupId,
          server_id: serverId,
          backup_path: backupPath,
          timestamp,
          size_bytes: 0,
          reason,
          status: 'completed',
        };
      }

      logger.info('Creating backup', { serverId, backupPath, reason });

      // Update status to pending
      await execute(
        `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [backupId, serverId, backupPath, timestamp, 0, reason, 'pending']
      );

      // Create tar.gz backup
      const tarCmd = process.platform === 'win32'
        ? `tar -czf "${backupPath}" -C "${serverPath}" "world"`
        : `tar -czf "${backupPath}" -C "${serverPath}" world`;

      execSync(tarCmd, { stdio: 'inherit' });

      // Get backup size
      const stats = fs.statSync(backupPath);
      const sizeBytes = stats.size;

      // Update backup record
      await execute(
        'UPDATE backups SET size_bytes = ?, status = ? WHERE id = ?',
        [sizeBytes, 'completed', backupId]
      );

      logger.info('Backup created successfully', {
        serverId,
        backupId,
        sizeBytes,
        path: backupPath,
      });

      return {
        id: backupId,
        server_id: serverId,
        backup_path: backupPath,
        timestamp,
        size_bytes: sizeBytes,
        reason,
        status: 'completed',
      };
    } catch (error) {
      // Mark backup as failed
      await execute('UPDATE backups SET status = ? WHERE id = ?', ['failed', backupId]);

      logger.error('Failed to create backup', { serverId, backupId, error });
      throw new ProcessError('Failed to create backup', { serverId, error: String(error) });
    }
  }

  /**
   * Get all backups for a server
   */
  async getBackups(serverId: string): Promise<Backup[]> {
    return query<Backup>(
      'SELECT * FROM backups WHERE server_id = ? ORDER BY timestamp DESC',
      [serverId]
    );
  }

  /**
   * Restore a server from a backup
   */
  async restoreBackup(serverId: string, backupId: string): Promise<void> {
    const backup = await queryOne<Backup>(
      'SELECT * FROM backups WHERE id = ? AND server_id = ?',
      [backupId, serverId]
    );

    if (!backup) {
      throw new NotFoundError('Backup', backupId);
    }

    if (!fs.existsSync(backup.backup_path)) {
      throw new ProcessError('Backup file not found', { backupPath: backup.backup_path });
    }

    const serverPath = path.join(this.basePath, `server-${serverId}`);
    const worldPath = path.join(serverPath, 'world');

    try {
      logger.info('Restoring server from backup', { serverId, backupId });

      // Remove current world
      if (fs.existsSync(worldPath)) {
        fs.rmSync(worldPath, { recursive: true });
      }

      // Extract backup
      const tarCmd = process.platform === 'win32'
        ? `tar -xzf "${backup.backup_path}" -C "${serverPath}"`
        : `tar -xzf "${backup.backup_path}" -C "${serverPath}"`;

      execSync(tarCmd, { stdio: 'inherit' });

      logger.info('Backup restored successfully', { serverId, backupId });
    } catch (error) {
      logger.error('Failed to restore backup', { serverId, backupId, error });
      throw new ProcessError('Failed to restore backup', {
        serverId,
        backupId,
        error: String(error),
      });
    }
  }

  /**
   * Delete a backup
   */
  async deleteBackup(serverId: string, backupId: string): Promise<void> {
    const backup = await queryOne<Backup>(
      'SELECT * FROM backups WHERE id = ? AND server_id = ?',
      [backupId, serverId]
    );

    if (!backup) {
      throw new NotFoundError('Backup', backupId);
    }

    try {
      logger.info('Deleting backup', { serverId, backupId });

      // Delete file if it exists
      if (fs.existsSync(backup.backup_path)) {
        fs.unlinkSync(backup.backup_path);
      }

      // Delete database record
      await execute('DELETE FROM backups WHERE id = ?', [backupId]);

      logger.info('Backup deleted successfully', { serverId, backupId });
    } catch (error) {
      logger.error('Failed to delete backup', { serverId, backupId, error });
      throw new ProcessError('Failed to delete backup', { serverId, backupId, error });
    }
  }

  /**
   * Get backup info
   */
  async getBackupInfo(serverId: string, backupId: string): Promise<Backup> {
    const backup = await queryOne<Backup>(
      'SELECT * FROM backups WHERE id = ? AND server_id = ?',
      [backupId, serverId]
    );

    if (!backup) {
      throw new NotFoundError('Backup', backupId);
    }

    return backup;
  }
}

export default new BackupManager();
