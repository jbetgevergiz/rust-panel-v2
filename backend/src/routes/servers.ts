import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import logger from '../utils/logger';
import serverManager from '../servers/server-manager';
import { createServerSchema, updateServerConfigSchema } from '../utils/validation';
import { query, queryOne, execute } from '../db/db';
import { Server, ServerConfig } from '../db/schema';
import { ValidationError, AppError } from '../utils/errors';

const router = Router();

/**
 * Validation middleware
 */
function validateRequest(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError('Validation failed', {
          errors: error.errors,
        });
      }
      throw error;
    }
  };
}

/**
 * GET /api/servers - List all servers
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const servers = await serverManager.getAllServers();
    const serverIds = servers.map((s) => s.id);

    // Get configs for all servers
    const configs =
      serverIds.length > 0
        ? await query<ServerConfig>(
            `SELECT * FROM server_configs WHERE server_id IN (${serverIds.map(() => '?').join(',')})`,
            serverIds
          )
        : [];

    const configMap = new Map(configs.map((c) => [c.server_id, c]));

    const response = servers.map((server) => ({
      ...server,
      config: configMap.get(server.id),
    }));

    res.json(response);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers - Create a new server
 */
router.post(
  '/',
  validateRequest(createServerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const server = await serverManager.createServer(req.body.name, {
        map_size: req.body.map_size,
        loot_amp: req.body.loot_amp,
        decay_rate: req.body.decay_rate,
        difficulty: req.body.difficulty,
        max_players: req.body.max_players,
        world_size: req.body.world_size,
        radiation_scale: req.body.radiation_scale,
        seed: req.body.seed,
        wipe_cadence: req.body.wipe_cadence,
      });

      res.status(201).json(server);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/servers/:id - Get server details
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const server = await serverManager.getServer(req.params.id);
    const config = await queryOne<ServerConfig>(
      'SELECT * FROM server_configs WHERE server_id = ?',
      [req.params.id]
    );

    res.json({ ...server, config });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/servers/:id - Delete a server
 */
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await serverManager.deleteServer(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/start - Start a server
 */
router.post('/:id/start', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await serverManager.startServer(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/stop - Stop a server
 */
router.post('/:id/stop', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await serverManager.stopServer(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/restart - Restart a server
 */
router.post('/:id/restart', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await serverManager.restartServer(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/servers/:id/status - Get server status
 */
router.get('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = await serverManager.getServerStatus(req.params.id);
    res.json(status);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/servers/:id/config - Get server configuration
 */
router.get('/:id/config', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const config = await queryOne<ServerConfig>(
      'SELECT * FROM server_configs WHERE server_id = ?',
      [req.params.id]
    );

    if (!config) {
      throw new Error('Server configuration not found');
    }

    res.json(config);
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/servers/:id/config - Update server configuration
 */
router.patch(
  '/:id/config',
  validateRequest(updateServerConfigSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Verify server exists
      await serverManager.getServer(req.params.id);

      // Build update query
      const updates: string[] = [];
      const values: unknown[] = [];
      const now = new Date().toISOString();

      if (req.body.name) {
        updates.push('name = ?');
        values.push(req.body.name);
      }
      if (req.body.map_size !== undefined) {
        updates.push('map_size = ?');
        values.push(req.body.map_size);
      }
      if (req.body.loot_amp !== undefined) {
        updates.push('loot_amp = ?');
        values.push(req.body.loot_amp);
      }
      if (req.body.decay_rate !== undefined) {
        updates.push('decay_rate = ?');
        values.push(req.body.decay_rate);
      }
      if (req.body.difficulty) {
        updates.push('difficulty = ?');
        values.push(req.body.difficulty);
      }
      if (req.body.max_players !== undefined) {
        updates.push('max_players = ?');
        values.push(req.body.max_players);
      }
      if (req.body.world_size !== undefined) {
        updates.push('world_size = ?');
        values.push(req.body.world_size);
      }
      if (req.body.radiation_scale !== undefined) {
        updates.push('radiation_scale = ?');
        values.push(req.body.radiation_scale);
      }

      updates.push('updated_at = ?');
      values.push(now);
      values.push(req.params.id);

      if (updates.length > 1) {
        await execute(
          `UPDATE server_configs SET ${updates.join(', ')} WHERE server_id = ?`,
          values
        );
      }

      const config = await queryOne<ServerConfig>(
        'SELECT * FROM server_configs WHERE server_id = ?',
        [req.params.id]
      );

      res.json(config);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
