import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import RCONClient from '../servers/rcon-client';
import serverManager from '../servers/server-manager';
import { rconCommandSchema, playerActionSchema } from '../utils/validation';
import { ValidationError, RCONError } from '../utils/errors';

const router = Router();

const rconPassword = 'mypassword'; // Should be configurable from env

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
 * POST /api/servers/:id/console/command - Execute RCON command
 */
router.post(
  '/:id/console/command',
  validateRequest(rconCommandSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const server = await serverManager.getServer(req.params.id);

      if (server.status !== 'running') {
        res.status(400).json({
          error: 'Server is not running',
          status: server.status,
        });
        return;
      }

      const rcon = new RCONClient('127.0.0.1', server.port, rconPassword);
      const response = await rcon.executeCommand(req.body.command);

      res.json({
        command: req.body.command,
        response,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/servers/:id/console - Get console output (placeholder)
 */
router.get('/:id/console', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const server = await serverManager.getServer(req.params.id);

    res.json({
      serverId: server.id,
      status: server.status,
      message: 'Use POST to execute commands',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/servers/:id/players - Get player list
 */
router.get('/:id/players', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const server = await serverManager.getServer(req.params.id);

    if (server.status !== 'running') {
      res.status(400).json({
        error: 'Server is not running',
        status: server.status,
        players: [],
      });
      return;
    }

    try {
      const rcon = new RCONClient('127.0.0.1', server.port, rconPassword);
      const output = await rcon.getPlayers();

      // Parse player list from output
      const players = output
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => ({
          name: line.trim(),
        }));

      res.json({
        serverId: server.id,
        playerCount: players.length,
        players,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to get player list',
        players: [],
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/players/:name/kick - Kick a player
 */
router.post(
  '/:id/players/:name/kick',
  validateRequest(playerActionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const server = await serverManager.getServer(req.params.id);

      if (server.status !== 'running') {
        res.status(400).json({
          error: 'Server is not running',
          status: server.status,
        });
        return;
      }

      const rcon = new RCONClient('127.0.0.1', server.port, rconPassword);
      await rcon.kickPlayer(req.params.name, req.body.reason);

      res.json({
        action: 'kick',
        player: req.params.name,
        reason: req.body.reason || 'No reason provided',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/servers/:id/players/:name/ban - Ban a player
 */
router.post(
  '/:id/players/:name/ban',
  validateRequest(playerActionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const server = await serverManager.getServer(req.params.id);

      if (server.status !== 'running') {
        res.status(400).json({
          error: 'Server is not running',
          status: server.status,
        });
        return;
      }

      const rcon = new RCONClient('127.0.0.1', server.port, rconPassword);
      await rcon.banPlayer(req.params.name, req.body.reason);

      res.json({
        action: 'ban',
        player: req.params.name,
        reason: req.body.reason || 'No reason provided',
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
