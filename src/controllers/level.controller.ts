import { NextFunction, Request, Response } from 'express';
import * as levelService from '../services/level.service';

export async function listLevels(req: Request, res: Response, next: NextFunction) {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;
    const isActive =
      req.query.isActive === 'true'
        ? true
        : req.query.isActive === 'false'
          ? false
          : undefined;
    const levels = await levelService.listLevels({ q, isActive });
    res.json({ success: true, data: levels });
  } catch (err) {
    next(err);
  }
}

export async function getLevel(req: Request, res: Response, next: NextFunction) {
  try {
    const level = await levelService.getLevelById(String(req.params.id));
    res.json({ success: true, data: level });
  } catch (err) {
    next(err);
  }
}

export async function createLevel(req: Request, res: Response, next: NextFunction) {
  try {
    const level = await levelService.createLevel(req.body);
    res.status(201).json({ success: true, data: level });
  } catch (err) {
    next(err);
  }
}

export async function updateLevel(req: Request, res: Response, next: NextFunction) {
  try {
    const level = await levelService.updateLevel(String(req.params.id), req.body);
    res.json({ success: true, data: level });
  } catch (err) {
    next(err);
  }
}

export async function deleteLevel(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await levelService.deleteLevel(String(req.params.id));
    res.json({ success: true, data: result, message: 'Level deleted successfully' });
  } catch (err) {
    next(err);
  }
}
