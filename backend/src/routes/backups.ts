import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import backupManager from '../servers/backup-manager';
import { manualBackupSchema } from '../utils/validation';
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
 * GET /api/servers/:id/backups - List all backups for a server
 */
router.get('/:id/backups', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const backups = await backupManager.getBackups(req.params.id);
    res.json(backups);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/servers/:id/backup - Create a manual backup
 */
router.post(
  '/:id/backup',
  validateRequest(manualBackupSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const backup = await backupManager.createBackup(
        req.params.id,
        req.body.reason || 'Manual backup'
      );

      res.status(201).json(backup);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/servers/:id/restore/:backup_id - Restore from a backup
 */
router.post(
  '/:id/restore/:backupId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await backupManager.restoreBackup(req.params.id, req.params.backupId);
      res.status(200).json({ message: 'Backup restored successfully' });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/servers/:id/backups/:backup_id - Delete a backup
 */
router.delete(
  '/:id/backups/:backupId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await backupManager.deleteBackup(req.params.id, req.params.backupId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
