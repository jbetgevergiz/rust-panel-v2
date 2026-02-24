import { execSync } from 'child_process';
import logger from '../utils/logger';
import { ConflictError, InsufficientResourcesError } from '../utils/errors';
import { query, execute, queryOne } from '../db/db';

/**
 * Port manager for assigning and releasing ports
 */
class PortManager {
  private portStart: number;
  private portEnd: number;

  constructor() {
    this.portStart = parseInt(process.env.PORT_POOL_START || '28015');
    this.portEnd = parseInt(process.env.PORT_POOL_END || '28050');
  }

  /**
   * Check if a port is available (not in use)
   */
  isPortAvailable(port: number): boolean {
    try {
      if (process.platform === 'win32') {
        // Windows netstat check
        execSync(`netstat -ano | findstr :${port}`, { stdio: 'pipe' });
        return false; // Port is in use
      } else {
        // Linux/macOS netstat check
        execSync(`netstat -tuln | grep ":${port} "`, { stdio: 'pipe' });
        return false;
      }
    } catch {
      return true; // Port is available
    }
  }

  /**
   * Get all ports currently assigned to servers
   */
  async getAssignedPorts(): Promise<number[]> {
    const result = await query<{ port: number }>(
      'SELECT DISTINCT port FROM servers ORDER BY port'
    );
    return result.map((r) => r.port);
  }

  /**
   * Find next available port
   */
  async getNextAvailablePort(): Promise<number> {
    const assignedPorts = await this.getAssignedPorts();
    const assignedSet = new Set(assignedPorts);

    for (let port = this.portStart; port <= this.portEnd; port++) {
      if (!assignedSet.has(port) && this.isPortAvailable(port)) {
        return port;
      }
    }

    throw new InsufficientResourcesError(
      `No available ports in range ${this.portStart}-${this.portEnd}`,
      { portStart: this.portStart, portEnd: this.portEnd }
    );
  }

  /**
   * Assign a specific port to a server (if available)
   */
  async assignPort(serverId: string, preferredPort?: number): Promise<number> {
    let port: number;

    if (preferredPort) {
      if (preferredPort < this.portStart || preferredPort > this.portEnd) {
        throw new ConflictError('Port outside available range', {
          port: preferredPort,
          range: `${this.portStart}-${this.portEnd}`,
        });
      }

      // Check if preferred port is available
      const existing = await queryOne<{ port: number }>(
        'SELECT port FROM servers WHERE port = ? AND id != ?',
        [preferredPort, serverId]
      );

      if (existing) {
        throw new ConflictError('Port already assigned to another server', {
          port: preferredPort,
        });
      }

      if (!this.isPortAvailable(preferredPort)) {
        throw new ConflictError('Port is in use by another process', {
          port: preferredPort,
        });
      }

      port = preferredPort;
    } else {
      port = await this.getNextAvailablePort();
    }

    logger.info('Port assigned to server', { serverId, port });
    return port;
  }

  /**
   * Release a port (no-op in this implementation, but useful for future extensions)
   */
  async releasePort(port: number): Promise<void> {
    logger.info('Port released', { port });
    // In a simple implementation, we just remove the port from the server
    // The actual port becomes available when the server entry is deleted
  }

  /**
   * Validate port is in valid range and format
   */
  validatePort(port: number): boolean {
    return (
      Number.isInteger(port) &&
      port >= this.portStart &&
      port <= this.portEnd
    );
  }
}

export default new PortManager();
