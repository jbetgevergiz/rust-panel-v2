import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import logger from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/error-handler';

// Import routes
import serversRouter from './routes/servers';
import wipesRouter from './routes/wipes';
import backupsRouter from './routes/backups';
import monitoringRouter from './routes/monitoring';
import consoleRouter from './routes/console';
import systemRouter from './routes/system';

const app = express();

/**
 * Trust proxy - important for production
 */
app.set('trust proxy', 1);

/**
 * Security middleware
 */
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  })
);

/**
 * Body parsing middleware
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/**
 * Logging middleware
 */
app.use(
  morgan(
    process.env.NODE_ENV === 'production'
      ? 'combined'
      : ':method :url :status :response-time ms',
    {
      stream: {
        write: (message: string) => {
          logger.info(message.trim());
        },
      },
    }
  )
);

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
const apiPrefix = process.env.API_PREFIX || '/api';

// Mount routers
app.use(`${apiPrefix}/servers`, serversRouter);
app.use(`${apiPrefix}/servers`, wipesRouter);
app.use(`${apiPrefix}/servers`, backupsRouter);
app.use(`${apiPrefix}/servers`, monitoringRouter);
app.use(`${apiPrefix}/servers`, consoleRouter);
app.use(`${apiPrefix}/system`, systemRouter);

/**
 * 404 handler (must be after all other routes)
 */
app.use(notFoundHandler);

/**
 * Global error handler (must be last)
 */
app.use(errorHandler);

export default app;
