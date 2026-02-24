import net from 'net';
import logger from '../utils/logger';
import { RCONError } from '../utils/errors';

/**
 * RCON protocol implementation for Rust servers
 * Rust uses Source RCON protocol (similar to Garry's Mod)
 */
class RCONClient {
  private host: string;
  private port: number;
  private password: string;
  private socket: net.Socket | null = null;
  private timeout: number;
  private maxRetries: number;

  constructor(host: string, port: number, password: string) {
    this.host = host;
    this.port = port;
    this.password = password;
    this.timeout = parseInt(process.env.RCON_TIMEOUT_MS || '5000');
    this.maxRetries = parseInt(process.env.RCON_MAX_RETRIES || '3');
  }

  /**
   * Connect to RCON server
   */
  private connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = new net.Socket();

      const timeout = setTimeout(() => {
        this.socket?.destroy();
        reject(new RCONError('RCON connection timeout'));
      }, this.timeout);

      this.socket.on('connect', () => {
        clearTimeout(timeout);
        resolve();
      });

      this.socket.on('error', (error) => {
        clearTimeout(timeout);
        reject(new RCONError(`RCON connection failed: ${error.message}`));
      });

      this.socket.connect(this.port, this.host);
    });
  }

  /**
   * Disconnect from RCON server
   */
  private disconnect(): void {
    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }
  }

  /**
   * Send RCON command and receive response
   */
  async executeCommand(command: string, retries: number = 0): Promise<string> {
    try {
      // Connect if not already connected
      if (!this.socket || !this.socket.readable) {
        await this.connect();
      }

      // Create RCON packet
      const packet = this.createPacket(command);

      return new Promise((resolve, reject) => {
        if (!this.socket) {
          return reject(new RCONError('Socket not available'));
        }

        const timeout = setTimeout(() => {
          this.disconnect();
          reject(new RCONError('RCON command timeout'));
        }, this.timeout);

        let response = '';

        const dataHandler = (data: Buffer) => {
          response += data.toString();

          // Check if we have a complete response (simplified)
          if (response.length > 0) {
            clearTimeout(timeout);
            this.socket?.removeListener('data', dataHandler);
            resolve(this.parseResponse(response));
          }
        };

        this.socket.on('data', dataHandler);
        this.socket.write(packet);
      });
    } catch (error) {
      // Retry logic
      if (retries < this.maxRetries) {
        logger.warn('RCON command failed, retrying', {
          command,
          attempt: retries + 1,
          maxRetries: this.maxRetries,
        });
        this.disconnect();
        return this.executeCommand(command, retries + 1);
      }

      logger.error('RCON command failed', { command, error });
      throw error instanceof RCONError
        ? error
        : new RCONError(`Failed to execute RCON command: ${command}`, { error });
    }
  }

  /**
   * Send quit command to gracefully stop server
   */
  async quit(): Promise<void> {
    try {
      await this.executeCommand('quit');
      logger.info('RCON quit command sent');
    } catch (error) {
      logger.error('Failed to send RCON quit command', { error });
      throw error;
    } finally {
      this.disconnect();
    }
  }

  /**
   * Get server status
   */
  async getStatus(): Promise<string> {
    return this.executeCommand('status');
  }

  /**
   * Get loaded plugins/extensions
   */
  async getInfo(): Promise<string> {
    return this.executeCommand('info');
  }

  /**
   * Get player list
   */
  async getPlayers(): Promise<string> {
    return this.executeCommand('players');
  }

  /**
   * Kick a player
   */
  async kickPlayer(playerName: string, reason?: string): Promise<void> {
    const command = reason
      ? `kick "${playerName}" "${reason}"`
      : `kick "${playerName}"`;
    await this.executeCommand(command);
  }

  /**
   * Ban a player
   */
  async banPlayer(playerName: string, reason?: string): Promise<void> {
    const command = reason
      ? `ban "${playerName}" "${reason}"`
      : `ban "${playerName}"`;
    await this.executeCommand(command);
  }

  /**
   * Unban a player
   */
  async unbanPlayer(playerName: string): Promise<void> {
    await this.executeCommand(`unban "${playerName}"`);
  }

  /**
   * Get plugin or variable value
   */
  async getConVar(varName: string): Promise<string> {
    return this.executeCommand(varName);
  }

  /**
   * Set plugin or variable value
   */
  async setConVar(varName: string, value: string): Promise<void> {
    await this.executeCommand(`${varName} ${value}`);
  }

  /**
   * Create RCON protocol packet
   * Format: 4 bytes (size) + 4 bytes (id) + 4 bytes (type) + command + 2 null bytes
   */
  private createPacket(command: string): Buffer {
    const commandBuf = Buffer.from(command, 'ascii');
    const size = 10 + commandBuf.length;

    const packet = Buffer.alloc(size + 4);
    packet.writeInt32LE(size, 0); // Size
    packet.writeInt32LE(0, 4); // ID
    packet.writeInt32LE(3, 8); // Type: 3 = SERVERDATA_EXECCOMMAND
    commandBuf.copy(packet, 12); // Command
    packet[packet.length - 2] = 0;
    packet[packet.length - 1] = 0;

    return packet;
  }

  /**
   * Parse RCON response
   */
  private parseResponse(data: string): string {
    // Remove RCON protocol headers and return just the text response
    return data
      .replace(/[\x00-\x1F]/g, '') // Remove control characters
      .trim();
  }
}

export default RCONClient;
