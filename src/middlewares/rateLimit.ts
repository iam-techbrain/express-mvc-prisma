import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options?: { windowMs?: number; max?: number }) {
  const windowMs = options?.windowMs ?? env.rateLimitWindowMs;
  const max = options?.max ?? env.rateLimitMax;
  const store = new Map<string, RateLimitEntry>();

  return (req: Request, res: Response, next: NextFunction): void => {
    if (env.nodeEnv === 'test') {
      next();
      return;
    }

    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = store.get(key);

    if (!entry || entry.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (entry.count >= max) {
      const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
      });
      return;
    }

    entry.count += 1;
    next();
  };
}
