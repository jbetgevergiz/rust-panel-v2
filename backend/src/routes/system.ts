import { Router, Request, Response, NextFunction } from 'express';
import steamcmdClient from '../steamcmd/steamcmd-client';
import { query } from '../db/db';
import { Server } from '../db/schema';

const router = Router();

/**
 * GET /api/system/steamcmd-status - Get SteamCMD status
 */
router.get('/steamcmd-status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = await steamcmdClient.getSteamCMDStatus();
    res.json(status);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/system/update-server-version - Check for and apply server updates
 */
router.post(
  '/update-server-version',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const servers = await query<Server>('SELECT * FROM servers');

      const updates = [];

      for (const server of servers) {
        try {
          const serverPath = `/root/.openclaw/workspace/rust-panel-v2/backend/data/rust-servers/server-${server.id}`;
          const version = await steamcmdClient.updateServer(serverPath);
          updates.push({
            serverId: server.id,
            success: true,
            version,
          });
        } catch (error) {
          updates.push({
            serverId: server.id,
            success: false,
            error: String(error),
          });
        }
      }

      res.json({
        message: 'Update check completed',
        updates,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/system/info - Get system information
 */
router.get('/info', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const steamcmdStatus = await steamcmdClient.getSteamCMDStatus();
    const serverCount = await query<{ count: number }>(
      'SELECT COUNT(*) as count FROM servers'
    );

    const runningCount = await query<{ count: number }>(
      "SELECT COUNT(*) as count FROM servers WHERE status = 'running'"
    );

    res.json({
      steamcmd: steamcmdStatus,
      servers: {
        total: serverCount[0]?.count || 0,
        running: runningCount[0]?.count || 0,
      },
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
