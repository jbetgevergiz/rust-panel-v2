import fs from 'fs';
import path from 'path';

/**
 * Test setup - runs before all tests
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = './data/test.db';
process.env.SERVERS_BASE_PATH = './data/test-servers';
process.env.STEAMCMD_PATH = './data/test-steamcmd';
process.env.PORT_POOL_START = '28100';
process.env.PORT_POOL_END = '28200';

// Create test directories
const testDirs = [
  './data',
  './data/test-servers',
  './data/test-steamcmd',
  './logs',
];

for (const dir of testDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Cleanup test database
const testDb = path.join(process.cwd(), 'data', 'test.db');
if (fs.existsSync(testDb)) {
  fs.unlinkSync(testDb);
}

// Silence logger during tests
process.env.LOG_LEVEL = 'silent';
