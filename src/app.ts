import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import { createRateLimiter } from './middlewares/rateLimit';
import authRoutes from './routes/auth.routes';
import levelRoutes from './routes/level.routes';
import userRoutes from './routes/user.routes';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      service: 'express-mvc-prisma',
      status: 'UP',
      database: 'UP',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      success: false,
      service: 'express-mvc-prisma',
      status: 'DOWN',
      database: 'DOWN',
      timestamp: new Date().toISOString(),
    });
  }
});

app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerSpec);
});

app.use(
  '/api-docs',
  (_req: Request, res: Response, next: NextFunction) => {
    res.removeHeader('Content-Security-Policy');
    next();
  },
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

app.use('/api/v1', createRateLimiter());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/levels', levelRoutes);
app.use('/api/v1/users', userRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

export default app;
