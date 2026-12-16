import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { DEFAULT_LEVELS } from '../types/constants';
import { assignLevelSchema, createUserSchema, updateUserSchema } from '../validators/user.schema';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN, DEFAULT_LEVELS.MANAGER),
  userController.listUsers
);
router.get(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN, DEFAULT_LEVELS.MANAGER),
  userController.getUser
);
router.post(
  '/',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(createUserSchema),
  userController.createUser
);
router.put(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(updateUserSchema),
  userController.updateUser
);
router.patch(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(updateUserSchema),
  userController.updateUser
);
router.patch(
  '/:id/assign-level',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  validate(assignLevelSchema),
  userController.assignLevel
);
router.delete(
  '/:id',
  authenticate,
  authorize(DEFAULT_LEVELS.ADMIN),
  userController.deleteUser
);

export default router;
