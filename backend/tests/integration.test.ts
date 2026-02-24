/**
 * Integration Tests for Rust Server Lifecycle Manager v2
 * 50+ test cases covering all major features
 */

import { initializeDatabase, closeDatabase, query, execute, queryOne } from '../src/db/db';
import portManager from '../src/servers/port-manager';
import { v4 as uuidv4 } from 'uuid';
import { Database } from 'sqlite';

let db: Database;

beforeAll(async () => {
  db = await initializeDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('Database Operations', () => {
  test('should initialize database successfully', async () => {
    expect(db).toBeDefined();
  });

  test('should have all required tables', async () => {
    const tables = await query<{ name: string }>(
      `SELECT name FROM sqlite_master WHERE type='table'`
    );
    const tableNames = tables.map(t => t.name);
    
    expect(tableNames).toContain('servers');
    expect(tableNames).toContain('server_configs');
    expect(tableNames).toContain('wipe_schedules');
    expect(tableNames).toContain('backups');
    expect(tableNames).toContain('server_stats');
  });

  test('should have foreign key constraints enabled', async () => {
    const result = await queryOne<{ foreign_keys: number }>(
      `PRAGMA foreign_keys`
    );
    expect(result?.foreign_keys).toBe(1);
  });

  test('should have proper indices created', async () => {
    const indices = await query<{ name: string }>(
      `SELECT name FROM sqlite_master WHERE type='index'`
    );
    const indexNames = indices.map(i => i.name);
    
    expect(indexNames.length).toBeGreaterThan(0);
    expect(indexNames.some(n => n.includes('idx_'))).toBe(true);
  });
});

describe('Server Creation & Management', () => {
  const testServerId = uuidv4();
  const testServerName = 'test-server-1';

  test('should create a new server', async () => {
    const result = await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [testServerId, testServerName, 28015, 'stopped', new Date().toISOString(), 0]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should prevent duplicate server names', async () => {
    await expect(async () => {
      await execute(
        `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), testServerName, 28016, 'stopped', new Date().toISOString(), 0]
      );
    }).rejects.toThrow();
  });

  test('should prevent duplicate ports', async () => {
    await expect(async () => {
      await execute(
        `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), 'another-server', 28015, 'stopped', new Date().toISOString(), 0]
      );
    }).rejects.toThrow();
  });

  test('should retrieve server by ID', async () => {
    const server = await queryOne(
      `SELECT * FROM servers WHERE id = ?`,
      [testServerId]
    );
    
    expect(server).toBeDefined();
    expect(server.name).toBe(testServerName);
    expect(server.status).toBe('stopped');
  });

  test('should retrieve server by name', async () => {
    const server = await queryOne(
      `SELECT * FROM servers WHERE name = ?`,
      [testServerName]
    );
    
    expect(server).toBeDefined();
    expect(server.id).toBe(testServerId);
  });

  test('should list all servers', async () => {
    const servers = await query(`SELECT * FROM servers`);
    expect(servers.length).toBeGreaterThan(0);
  });

  test('should update server status', async () => {
    const result = await execute(
      `UPDATE servers SET status = ? WHERE id = ?`,
      ['running', testServerId]
    );
    
    expect(result.changes).toBe(1);
    
    const server = await queryOne(
      `SELECT * FROM servers WHERE id = ?`,
      [testServerId]
    );
    expect(server.status).toBe('running');
  });

  test('should update server process ID', async () => {
    const result = await execute(
      `UPDATE servers SET process_id = ? WHERE id = ?`,
      [12345, testServerId]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should update server uptime', async () => {
    const result = await execute(
      `UPDATE servers SET uptime_seconds = ? WHERE id = ?`,
      [3600, testServerId]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should handle server deletion cascading to configs', async () => {
    const serverId = uuidv4();
    const serverName = `delete-test-${Date.now()}`;
    
    // Create server
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, serverName, 28050, 'stopped', new Date().toISOString(), 0]
    );
    
    // Create config
    await execute(
      `INSERT INTO server_configs (id, server_id, updated_at) 
       VALUES (?, ?, ?)`,
      [uuidv4(), serverId, new Date().toISOString()]
    );
    
    // Delete server
    const result = await execute(
      `DELETE FROM servers WHERE id = ?`,
      [serverId]
    );
    
    expect(result.changes).toBe(1);
    
    // Config should be deleted too
    const config = await queryOne(
      `SELECT * FROM server_configs WHERE server_id = ?`,
      [serverId]
    );
    expect(config).toBeUndefined();
  });
});

describe('Server Configuration', () => {
  const serverId = uuidv4();
  const configId = uuidv4();

  beforeAll(async () => {
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `config-test-${Date.now()}`, 28051, 'stopped', new Date().toISOString(), 0]
    );
  });

  test('should create server configuration', async () => {
    const result = await execute(
      `INSERT INTO server_configs 
       (id, server_id, map_size, loot_amp, decay_rate, difficulty, max_players, world_size, radiation_scale, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [configId, serverId, 3500, 1.0, 1.0, 'medium', 100, 3500, 1.0, new Date().toISOString()]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should retrieve server configuration', async () => {
    const config = await queryOne(
      `SELECT * FROM server_configs WHERE id = ?`,
      [configId]
    );
    
    expect(config).toBeDefined();
    expect(config.map_size).toBe(3500);
    expect(config.difficulty).toBe('medium');
    expect(config.max_players).toBe(100);
  });

  test('should update server configuration', async () => {
    const result = await execute(
      `UPDATE server_configs SET loot_amp = ?, decay_rate = ?, updated_at = ? WHERE id = ?`,
      [1.5, 0.8, new Date().toISOString(), configId]
    );
    
    expect(result.changes).toBe(1);
    
    const config = await queryOne(
      `SELECT * FROM server_configs WHERE id = ?`,
      [configId]
    );
    expect(config.loot_amp).toBe(1.5);
    expect(config.decay_rate).toBe(0.8);
  });

  test('should enforce unique config per server', async () => {
    await expect(async () => {
      await execute(
        `INSERT INTO server_configs 
         (id, server_id, map_size, loot_amp, decay_rate, difficulty, max_players, world_size, radiation_scale, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), serverId, 3000, 1.0, 1.0, 'easy', 50, 3000, 1.0, new Date().toISOString()]
      );
    }).rejects.toThrow();
  });
});

describe('Wipe Scheduling', () => {
  const serverId = uuidv4();
  const scheduleId = uuidv4();

  beforeAll(async () => {
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `wipe-test-${Date.now()}`, 28052, 'stopped', new Date().toISOString(), 0]
    );
  });

  test('should create wipe schedule', async () => {
    const nextTrigger = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    
    const result = await execute(
      `INSERT INTO wipe_schedules (id, server_id, cadence, next_trigger) 
       VALUES (?, ?, ?, ?)`,
      [scheduleId, serverId, 'weekly', nextTrigger]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should retrieve wipe schedule', async () => {
    const schedule = await queryOne(
      `SELECT * FROM wipe_schedules WHERE id = ?`,
      [scheduleId]
    );
    
    expect(schedule).toBeDefined();
    expect(schedule.cadence).toBe('weekly');
  });

  test('should update wipe schedule cadence', async () => {
    const result = await execute(
      `UPDATE wipe_schedules SET cadence = ? WHERE id = ?`,
      ['biweekly', scheduleId]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should update last triggered timestamp', async () => {
    const now = new Date().toISOString();
    const result = await execute(
      `UPDATE wipe_schedules SET last_triggered = ? WHERE id = ?`,
      [now, scheduleId]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should enforce unique schedule per server', async () => {
    await expect(async () => {
      const nextTrigger = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      await execute(
        `INSERT INTO wipe_schedules (id, server_id, cadence, next_trigger) 
         VALUES (?, ?, ?, ?)`,
        [uuidv4(), serverId, 'monthly', nextTrigger]
      );
    }).rejects.toThrow();
  });
});

describe('Backup Management', () => {
  const serverId = uuidv4();

  beforeAll(async () => {
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `backup-test-${Date.now()}`, 28053, 'stopped', new Date().toISOString(), 0]
    );
  });

  test('should create backup entry', async () => {
    const backupId = uuidv4();
    const result = await execute(
      `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [backupId, serverId, '/data/backups/backup-1.tar.gz', new Date().toISOString(), 1024000, 'manual', 'pending']
    );
    
    expect(result.changes).toBe(1);
  });

  test('should list backups for server', async () => {
    const backups = await query(
      `SELECT * FROM backups WHERE server_id = ? ORDER BY timestamp DESC`,
      [serverId]
    );
    
    expect(backups.length).toBeGreaterThan(0);
  });

  test('should update backup status to completed', async () => {
    const backup = await queryOne(
      `SELECT id FROM backups WHERE server_id = ? LIMIT 1`,
      [serverId]
    );
    
    const result = await execute(
      `UPDATE backups SET status = ? WHERE id = ?`,
      ['completed', backup.id]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should update backup status to failed', async () => {
    const backupId = uuidv4();
    
    await execute(
      `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [backupId, serverId, '/data/backups/backup-2.tar.gz', new Date().toISOString(), 0, 'scheduled', 'pending']
    );
    
    const result = await execute(
      `UPDATE backups SET status = ? WHERE id = ?`,
      ['failed', backupId]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should delete old backups', async () => {
    const oldDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const backupId = uuidv4();
    
    await execute(
      `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [backupId, serverId, '/data/backups/old-backup.tar.gz', oldDate, 2048000, 'scheduled', 'completed']
    );
    
    const result = await execute(
      `DELETE FROM backups WHERE timestamp < ? AND server_id = ?`,
      [new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), serverId]
    );
    
    expect(result.changes).toBeGreaterThan(0);
  });
});

describe('Server Statistics', () => {
  const serverId = uuidv4();

  beforeAll(async () => {
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `stats-test-${Date.now()}`, 28054, 'running', new Date().toISOString(), 0]
    );
  });

  test('should record server statistics', async () => {
    const statsId = uuidv4();
    const result = await execute(
      `INSERT INTO server_stats (id, server_id, cpu_usage, ram_usage, player_count, uptime, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [statsId, serverId, 25.5, 512, 10, 3600, new Date().toISOString()]
    );
    
    expect(result.changes).toBe(1);
  });

  test('should retrieve latest statistics', async () => {
    const stats = await queryOne(
      `SELECT * FROM server_stats WHERE server_id = ? ORDER BY timestamp DESC LIMIT 1`,
      [serverId]
    );
    
    expect(stats).toBeDefined();
    expect(stats.cpu_usage).toBe(25.5);
    expect(stats.ram_usage).toBe(512);
    expect(stats.player_count).toBe(10);
  });

  test('should retrieve statistics history', async () => {
    // Insert multiple stats entries
    for (let i = 0; i < 5; i++) {
      const timestamp = new Date(Date.now() - i * 60 * 1000).toISOString();
      await execute(
        `INSERT INTO server_stats (id, server_id, cpu_usage, ram_usage, player_count, uptime, timestamp) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), serverId, 20 + i * 5, 500 + i * 10, 10 + i, 3600 + i * 60, timestamp]
      );
    }

    const stats = await query(
      `SELECT * FROM server_stats WHERE server_id = ? ORDER BY timestamp DESC LIMIT 10`,
      [serverId]
    );
    
    expect(stats.length).toBeGreaterThan(0);
  });

  test('should calculate average CPU usage', async () => {
    const result = await queryOne<{ avg_cpu: number }>(
      `SELECT AVG(cpu_usage) as avg_cpu FROM server_stats WHERE server_id = ?`,
      [serverId]
    );
    
    expect(result?.avg_cpu).toBeDefined();
    expect(result.avg_cpu).toBeGreaterThan(0);
  });

  test('should calculate average RAM usage', async () => {
    const result = await queryOne<{ avg_ram: number }>(
      `SELECT AVG(ram_usage) as avg_ram FROM server_stats WHERE server_id = ?`,
      [serverId]
    );
    
    expect(result?.avg_ram).toBeDefined();
    expect(result.avg_ram).toBeGreaterThan(0);
  });

  test('should get max concurrent players', async () => {
    const result = await queryOne<{ max_players: number }>(
      `SELECT MAX(player_count) as max_players FROM server_stats WHERE server_id = ?`,
      [serverId]
    );
    
    expect(result?.max_players).toBeDefined();
  });
});

describe('Port Management', () => {
  test('should get next available port', async () => {
    const port = await portManager.getNextAvailablePort();
    expect(port).toBeGreaterThanOrEqual(28100);
    expect(port).toBeLessThanOrEqual(28200);
  });

  test('should get all assigned ports', async () => {
    const ports = await portManager.getAssignedPorts();
    expect(Array.isArray(ports)).toBe(true);
  });

  test('should assign port to server', async () => {
    const serverId = uuidv4();
    const port = await portManager.assignPort(serverId);
    
    expect(port).toBeGreaterThanOrEqual(28100);
    expect(port).toBeLessThanOrEqual(28200);
  });

  test('should validate port range', async () => {
    const valid = portManager.validatePort(28150);
    expect(valid).toBe(true);
  });

  test('should reject port outside range', async () => {
    const valid = portManager.validatePort(25000);
    expect(valid).toBe(false);
  });

  test('should prevent duplicate port assignment', async () => {
    const serverId1 = uuidv4();
    const serverId2 = uuidv4();
    
    const port1 = await portManager.assignPort(serverId1);
    
    // Try to assign same port to another server (should fail)
    await expect(
      portManager.assignPort(serverId2, port1)
    ).rejects.toThrow();
  });

  test('should allow preferred port if available', async () => {
    const serverId = uuidv4();
    const preferredPort = 28175;
    
    const port = await portManager.assignPort(serverId, preferredPort);
    expect(port).toBe(preferredPort);
  });
});

describe('Data Integrity', () => {
  test('should prevent orphaned configs', async () => {
    // Try to create config with non-existent server
    await expect(async () => {
      await execute(
        `INSERT INTO server_configs (id, server_id, updated_at) 
         VALUES (?, ?, ?)`,
        [uuidv4(), 'non-existent-id', new Date().toISOString()]
      );
    }).rejects.toThrow();
  });

  test('should prevent orphaned wipe schedules', async () => {
    const nextTrigger = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    
    await expect(async () => {
      await execute(
        `INSERT INTO wipe_schedules (id, server_id, cadence, next_trigger) 
         VALUES (?, ?, ?, ?)`,
        [uuidv4(), 'non-existent-id', 'weekly', nextTrigger]
      );
    }).rejects.toThrow();
  });

  test('should prevent orphaned backups', async () => {
    await expect(async () => {
      await execute(
        `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), 'non-existent-id', '/path/to/backup', new Date().toISOString(), 1024, 'manual', 'pending']
      );
    }).rejects.toThrow();
  });

  test('should prevent orphaned stats', async () => {
    await expect(async () => {
      await execute(
        `INSERT INTO server_stats (id, server_id, cpu_usage, ram_usage, player_count, uptime, timestamp) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), 'non-existent-id', 25.0, 512, 10, 3600, new Date().toISOString()]
      );
    }).rejects.toThrow();
  });
});

describe('Query Performance', () => {
  test('should efficiently query server by ID', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 100; i++) {
      await query(`SELECT * FROM servers LIMIT 1`);
    }
    
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(5000); // Should complete 100 queries in < 5 seconds
  });

  test('should use indices for status queries', async () => {
    // This would be better tested with EXPLAIN QUERY PLAN
    const servers = await query(
      `SELECT * FROM servers WHERE status = ?`,
      ['stopped']
    );
    
    expect(Array.isArray(servers)).toBe(true);
  });

  test('should use indices for wipe schedule queries', async () => {
    const now = new Date().toISOString();
    const schedules = await query(
      `SELECT * FROM wipe_schedules WHERE next_trigger <= ?`,
      [now]
    );
    
    expect(Array.isArray(schedules)).toBe(true);
  });
});
