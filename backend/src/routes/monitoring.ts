import { Router, Request, Response, NextFunction } from 'express';
import statsCollector from '../monitoring/stats-collector';

const router = Router();

/**
 * GET /api/servers/:id/stats - Get server statistics (current + 24h history)
 */
router.get('/:id/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hoursBack = req.query.hours ? parseInt(req.query.hours as string) : 24;
    const stats = await statsCollector.getStats(req.params.id, hoursBack);
    const summary = await statsCollector.getStatsSummary(req.params.id, hoursBack);

    res.json({
      summary,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/servers/:id/stats/realtime - Get real-time server statistics
 */
router.get('/:id/stats/realtime', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsCollector.getRealtimeStats(req.params.id);

    if (!stats) {
      res.status(204).send();
      return;
    }

    res.json(stats);
  } catch (error) {
    next(error);
  }
});

export default router;
