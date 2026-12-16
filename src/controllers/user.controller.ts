import { NextFunction, Request, Response } from 'express';
import * as userService from '../services/user.service';

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const levelId = typeof req.query.levelId === 'string' ? req.query.levelId : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;
    const users = await userService.listUsers({ levelId, q });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getUserById(String(req.params.id));
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.updateUser(String(req.params.id), req.body);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function assignLevel(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.assignUserLevel(String(req.params.id), req.body.levelId);
    res.json({ success: true, data: user, message: 'Level assigned successfully' });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await userService.deleteUser(String(req.params.id), req.user!.id);
    res.json({ success: true, data: result, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
}
