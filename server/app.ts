/**
 * server/app.ts
 * ---------------------------------------------------------------------------
 * Configures the Express application with JSON parsing, security headers,
 * REST API routes (/products and /cart), and centralized error handling.
 */

import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import productRoutes from './routes/productRoutes.ts';
import cartRoutes from './routes/cartRoutes.ts';

export function createExpressApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Lightweight baseline security headers for API responses.
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check endpoint (useful for monitoring / verifying Express is running).
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', service: 'kestrel-goods-server' });
  });

  // Required REST API routes mounted directly at root paths.
  app.use('/products', productRoutes);
  app.use('/cart', cartRoutes);

  // Gracefully handle malformed JSON request bodies.
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (
      err instanceof SyntaxError &&
      'status' in err &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid JSON payload in request body.',
      });
      return;
    }
    next(err);
  });

  return app;
}
