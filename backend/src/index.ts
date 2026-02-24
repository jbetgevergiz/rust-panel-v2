import dotenv from 'dotenv';
import app from './app';
import logger from './utils/logger';
import { initializeDatabase } from './db/db';
import wipeScheduler from './servers/wipe-scheduler';
import statsCollector from './monitoring/stats-collector';

// Load environment variables
dotenv.config();

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Start the server
 */
async function start(): Promise<void> {
  try {
    // Initialize database
    logger.info('Initializing database...');
    await initializeDatabase();
    logger.info('Database initialized');

    // Start background schedulers
    logger.info('Starting background schedulers...');
    wipeScheduler.start();
    statsCollector.start();
    logger.info('Background schedulers started');

    // Start HTTP server
    const server = app.listen(PORT, HOST, () => {
      logger.info(`🚀 Server running`, {
        host: HOST,
        port: PORT,
        environment: process.env.NODE_ENV || 'development',
        version: '2.0.0',
      });
    });

    /**
     * Graceful shutdown
     */
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, shutting down gracefully...');
      server.close(async () => {
        wipeScheduler.stop();
        statsCollector.stop();
        logger.info('Server shut down successfully');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT received, shutting down gracefully...');
      server.close(async () => {
        wipeScheduler.stop();
        statsCollector.stop();
        logger.info('Server shut down successfully');
        process.exit(0);
      });
    });

    /**
     * Unhandled exceptions
     */
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', { error: error.message, stack: error.stack });
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection', {
        reason: String(reason),
        promise: String(promise),
      });
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

// Start the application
start();
