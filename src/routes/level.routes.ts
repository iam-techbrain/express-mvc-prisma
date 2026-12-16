import { Router } from 'express';
import * as levelController from '../controllers/level.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { DEFAULT_LEVELS } from '../types/constants';
import { createLevelSchema, updateLevelSchema } from '../validators/level.schema';

const router = Router();

router.get('/', authenticate, levelController.listLevels);
router.get('/:id', authenticate, levelController.getLevel);
router.post(
  '/',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(createLevelSchema),
  levelController.createLevel
);
router.put(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(updateLevelSchema),
  levelController.updateLevel
);
router.patch(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(updateLevelSchema),
  levelController.updateLevel
);
router.delete(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  levelController.deleteLevel
);

export default router;
