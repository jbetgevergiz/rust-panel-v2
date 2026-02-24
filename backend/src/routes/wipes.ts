import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import wipeScheduler from '../servers/wipe-scheduler';
import { updateWipeScheduleSchema, manualWipeSchema } from '../utils/validation';
import { ValidationError } from '../utils/errors';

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
 * GET /api/servers/:id/wipe-schedule - Get wipe schedule
 */
router.get('/:id/wipe-schedule', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schedule = await wipeScheduler.getWipeSchedule(req.params.id);
    res.json(schedule);
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/servers/:id/wipe-schedule - Update wipe schedule
 */
router.patch(
  '/:id/wipe-schedule',
  validateRequest(updateWipeScheduleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const nextTrigger = await wipeScheduler.updateWipeSchedule(
        req.params.id,
        req.body.cadence
      );

      const schedule = await wipeScheduler.getWipeSchedule(req.params.id);
      res.json(schedule);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/servers/:id/wipe - Perform manual wipe
 */
router.post(
  '/:id/wipe',
  validateRequest(manualWipeSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.body.confirmed) {
        res.status(400).json({
          error: 'Wipe must be confirmed',
          message: 'Set confirmed: true to proceed',
        });
        return;
      }

      const result = await wipeScheduler.manualWipe(req.params.id, req.body.confirmed);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
