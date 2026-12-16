import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  levelId: string | null;
  levelName: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        levelId: true,
        level: {
          select: { id: true, name: true, isActive: true },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid or inactive user account', 401);
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      levelId: user.levelId,
      levelName: user.level && user.level.isActive ? user.level.name : null,
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Invalid or expired token', 401));
  }
}

export function authorize(...allowedLevels: string[]) {
  const normalizedAllowed = allowedLevels.map((l) => l.toUpperCase());

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const userLevel = req.user.levelName?.toUpperCase();
    if (!userLevel || !normalizedAllowed.includes(userLevel)) {
      next(new AppError('You do not have permission to perform this action', 403));
      return;
    }

    next();
  };
}
