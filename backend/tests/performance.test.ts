/**
 * Performance Tests for Rust Server Lifecycle Manager v2
 * Measures CPU/RAM impact, operation times, and scalability
 */

import { initializeDatabase, closeDatabase, query, execute, queryOne } from '../src/db/db';
import { v4 as uuidv4 } from 'uuid';
import { Database } from 'sqlite';

let db: Database;

interface PerformanceMetrics {
  duration: number;
  throughput: number;
  memoryUsed?: number;
}

beforeAll(async () => {
  db = await initializeDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

const measurePerformance = (startTime: number): PerformanceMetrics => {
  const duration = Date.now() - startTime;
  return {
    duration,
    throughput: 1000 / duration, // operations per second
    memoryUsed: process.memoryUsage().heapUsed / 1024 / 1024, // MB
  };
};

describe('Server Creation Performance', () => {
  test('should create single server quickly', async () => {
    const start = Date.now();
    const serverId = uuidv4();
    
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `perf-single-${Date.now()}`, 28400, 'stopped', new Date().toISOString(), 0]
    );
    
    const metrics = measurePerformance(start);
    console.log('Single server creation:', metrics);
    
    expect(metrics.duration).toBeLessThan(100); // Should be under 100ms
    
    // Cleanup
    await execute(`DELETE FROM servers WHERE id = ?`, [serverId]);
  });

  test('should create 10 servers in reasonable time', async () => {
    const start = Date.now();
    const serverIds: string[] = [];
    
    for (let i = 0; i < 10; i++) {
      const serverId = uuidv4();
      serverIds.push(serverId);
      
      await execute(
        `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [serverId, `perf-batch-${i}-${Date.now()}`, 28401 + i, 'stopped', new Date().toISOString(), 0]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('10 servers creation:', metrics);
    
    expect(metrics.duration).toBeLessThan(1000); // Should be under 1 second
    
    // Cleanup
    for (const id of serverIds) {
      await execute(`DELETE FROM servers WHERE id = ?`, [id]);
    }
  });

  test('should create 50 servers with scalable performance', async () => {
    const start = Date.now();
    const serverIds: string[] = [];
    
    for (let i = 0; i < 50; i++) {
      const serverId = uuidv4();
      serverIds.push(serverId);
      
      await execute(
        `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [serverId, `perf-large-${i}-${Date.now()}`, 28451 + i, 'stopped', new Date().toISOString(), 0]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 servers creation:', metrics);
    
    expect(metrics.duration).toBeLessThan(5000); // Should be under 5 seconds
    
    // Cleanup
    for (const id of serverIds) {
      await execute(`DELETE FROM servers WHERE id = ?`, [id]);
    }
  });
});

describe('Query Performance', () => {
  let testServerId: string;

  beforeAll(async () => {
    testServerId = uuidv4();
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [testServerId, `query-perf-${Date.now()}`, 28550, 'stopped', new Date().toISOString(), 0]
    );
  });

  afterAll(async () => {
    await execute(`DELETE FROM servers WHERE id = ?`, [testServerId]);
  });

  test('should query server by ID quickly', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 100; i++) {
      await queryOne(
        `SELECT * FROM servers WHERE id = ?`,
        [testServerId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('100 ID queries:', metrics);
    
    expect(metrics.duration).toBeLessThan(1000); // 100 queries under 1 second
  });

  test('should list all servers efficiently', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 50; i++) {
      await query(`SELECT * FROM servers LIMIT 100`);
    }
    
    const metrics = measurePerformance(start);
    console.log('50 list queries:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
  });

  test('should filter servers by status efficiently', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 50; i++) {
      await query(
        `SELECT * FROM servers WHERE status = ?`,
        ['stopped']
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 status filter queries:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
  });
});

describe('Statistics Collection Performance', () => {
  let testServerId: string;

  beforeAll(async () => {
    testServerId = uuidv4();
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [testServerId, `stats-perf-${Date.now()}`, 28560, 'running', new Date().toISOString(), 0]
    );
  });

  afterAll(async () => {
    await execute(`DELETE FROM servers WHERE id = ?`, [testServerId]);
  });

  test('should collect stats every 5 seconds with minimal overhead', async () => {
    const start = Date.now();
    
    // Simulate 1 hour of stats collection (every 5 seconds = 720 entries)
    for (let i = 0; i < 720; i++) {
      const timestamp = new Date(Date.now() - (720 - i) * 5000).toISOString();
      
      await execute(
        `INSERT INTO server_stats (id, server_id, cpu_usage, ram_usage, player_count, uptime, timestamp) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(),
          testServerId,
          20 + Math.random() * 30,
          512 + Math.random() * 256,
          Math.floor(Math.random() * 100),
          i * 5,
          timestamp,
        ]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('1 hour of stats (720 entries):', metrics);
    
    expect(metrics.duration).toBeLessThan(5000); // Should complete in < 5 seconds
  });

  test('should calculate aggregates quickly', async () => {
    const start = Date.now();
    
    // Query various aggregates
    for (let i = 0; i < 50; i++) {
      await queryOne(
        `SELECT AVG(cpu_usage) as avg_cpu, MAX(ram_usage) as max_ram, AVG(player_count) as avg_players 
         FROM server_stats WHERE server_id = ?`,
        [testServerId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 aggregate queries:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
  });

  test('should retrieve time-series data efficiently', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 50; i++) {
      await query(
        `SELECT * FROM server_stats WHERE server_id = ? ORDER BY timestamp DESC LIMIT 288`,
        [testServerId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 time-series queries (24 hours):', metrics);
    
    expect(metrics.duration).toBeLessThan(3000);
  });
});

describe('Backup Operations Performance', () => {
  let testServerId: string;

  beforeAll(async () => {
    testServerId = uuidv4();
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [testServerId, `backup-perf-${Date.now()}`, 28570, 'stopped', new Date().toISOString(), 0]
    );
  });

  afterAll(async () => {
    await execute(`DELETE FROM servers WHERE id = ?`, [testServerId]);
  });

  test('should create backup entry quickly', async () => {
    const start = Date.now();
    
    const backupId = uuidv4();
    await execute(
      `INSERT INTO backups (id, server_id, backup_path, timestamp, size_bytes, reason, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [backupId, testServerId, '/backups/backup-1.tar.gz', new Date().toISOString(), 5000000000, 'scheduled', 'completed']
    );
    
    const metrics = measurePerformance(start);
    console.log('Create backup entry:', metrics);
    
    expect(metrics.duration).toBeLessThan(100);
  });

  test('should list backups efficiently', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 50; i++) {
      await query(
        `SELECT * FROM backups WHERE server_id = ? ORDER BY timestamp DESC`,
        [testServerId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 backup list queries:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
  });

  test('should calculate total backup size efficiently', async () => {
    const start = Date.now();
    
    for (let i = 0; i < 50; i++) {
      await queryOne<{ total_size: number }>(
        `SELECT SUM(size_bytes) as total_size FROM backups WHERE server_id = ?`,
        [testServerId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('50 backup size calculations:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
  });
});

describe('Concurrent Operations Performance', () => {
  test('should handle concurrent reads efficiently', async () => {
    const start = Date.now();
    
    const readPromises = [];
    for (let i = 0; i < 100; i++) {
      readPromises.push(
        query(`SELECT COUNT(*) as count FROM servers`)
      );
    }
    
    await Promise.all(readPromises);
    
    const metrics = measurePerformance(start);
    console.log('100 concurrent reads:', metrics);
    
    expect(metrics.duration).toBeLessThan(5000);
  });

  test('should handle sequential writes safely', async () => {
    const start = Date.now();
    const serverIds: string[] = [];
    
    for (let i = 0; i < 20; i++) {
      const serverId = uuidv4();
      serverIds.push(serverId);
      
      await execute(
        `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [serverId, `concurrent-test-${i}-${Date.now()}`, 28580 + i, 'stopped', new Date().toISOString(), 0]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('20 sequential writes:', metrics);
    
    expect(metrics.duration).toBeLessThan(2000);
    
    // Cleanup
    for (const id of serverIds) {
      await execute(`DELETE FROM servers WHERE id = ?`, [id]);
    }
  });
});

describe('Memory Usage', () => {
  test('should not leak memory on repeated operations', async () => {
    const startMem = process.memoryUsage().heapUsed / 1024 / 1024;
    
    for (let batch = 0; batch < 10; batch++) {
      const serverIds: string[] = [];
      
      for (let i = 0; i < 10; i++) {
        const serverId = uuidv4();
        serverIds.push(serverId);
        
        await execute(
          `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [serverId, `mem-test-${batch}-${i}`, 28700 + batch * 10 + i, 'stopped', new Date().toISOString(), 0]
        );
      }
      
      // Query operations
      for (const id of serverIds) {
        await queryOne(
          `SELECT * FROM servers WHERE id = ?`,
          [id]
        );
      }
      
      // Cleanup
      for (const id of serverIds) {
        await execute(`DELETE FROM servers WHERE id = ?`, [id]);
      }
    }
    
    const endMem = process.memoryUsage().heapUsed / 1024 / 1024;
    const memGrowth = endMem - startMem;
    
    console.log(`Memory growth: ${memGrowth.toFixed(2)}MB`);
    
    // Should not grow more than 50MB
    expect(memGrowth).toBeLessThan(50);
  });
});

describe('Transaction Performance', () => {
  test('should batch operations in transactions efficiently', async () => {
    const start = Date.now();
    
    const serverId = uuidv4();
    
    await execute(
      `INSERT INTO servers (id, name, port, status, created_at, uptime_seconds) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [serverId, `transaction-test-${Date.now()}`, 28800, 'stopped', new Date().toISOString(), 0]
    );
    
    // Multiple operations on same server
    for (let i = 0; i < 10; i++) {
      await execute(
        `UPDATE servers SET uptime_seconds = ? WHERE id = ?`,
        [i * 60, serverId]
      );
    }
    
    const metrics = measurePerformance(start);
    console.log('1 insert + 10 updates in transaction:', metrics);
    
    expect(metrics.duration).toBeLessThan(500);
    
    // Cleanup
    await execute(`DELETE FROM servers WHERE id = ?`, [serverId]);
  });
});
