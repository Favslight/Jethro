import fastify, { FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { env } from './config/env';

// Import route plugins
import authRoutes from './modules/auth/auth.routes';
import { publicAppointmentsRoutes, adminAppointmentsRoutes } from './modules/appointments/appointments.routes';
import { publicAvailabilityRoutes, adminAvailabilityRoutes } from './modules/availability/availability.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import { adminSocialsRoutes, publicSocialsRoutes } from './modules/socials/socials.routes';

export const buildApp = (): FastifyInstance => {
  const app = fastify({
    logger: {
      level: 'info',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
  });

  const allowedOrigins = new Set([
    env.FRONTEND_URL,
    'https://jethro-mark.onrender.com',
    'https://jethromarkdaar.com',
    'https://www.jethromarkdaar.com',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);

  // 1. Register Helmet for secure HTTP headers
  app.register(helmet, {
    global: true,
  });

  // 2. Register CORS restricted to the frontend application
  app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  // 3. Register Global Rate Limiting
  app.register(rateLimit, {
    max: 100, // 100 requests
    timeWindow: '1 minute', // per minute
    errorResponseBuilder: (request, context) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Please try again in ${context.after}.`,
    }),
  });

  // 4. Register Cookie plugin for HTTP-only credentials
  app.register(cookie, {
    secret: env.COOKIE_SECRET,
    hook: 'onRequest',
  });

  // 5. Register JWT plugin
  app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: {
      cookieName: 'admin_token',
      signed: false, // Cookie parsing handles validation, cookie value itself is standard signed token
    },
  });

  // 6. Register API Routing Groups
  app.register(authRoutes, { prefix: '/api/auth' });
  app.register(publicAppointmentsRoutes, { prefix: '/api/appointments' });
  app.register(adminAppointmentsRoutes, { prefix: '/api/admin/appointments' });
  app.register(publicAvailabilityRoutes, { prefix: '/api/availability' });
  app.register(publicSocialsRoutes, { prefix: '/api/socials' });
  app.register(adminAvailabilityRoutes, { prefix: '/api/admin' });
  app.register(adminSocialsRoutes, { prefix: '/api/admin/socials' });
  app.register(dashboardRoutes, { prefix: '/api/admin/dashboard' });

  // Health check endpoint
  app.get('/api/health', async () => {
    return { status: 'healthy', timestamp: new Date() };
  });

  // 7. Secure Global Error Handler (Sanitizes errors for production)
  app.setErrorHandler((error, request, reply) => {
    const err = error as Error & { statusCode?: number; validation?: unknown };
    const statusCode = err.statusCode || 500;
    
    // Log error internally
    request.log.error(err);

    // Format output
    if (statusCode === 429) {
      return reply.status(429).send({ error: err.message });
    }

    if (err.validation) {
      return reply.status(400).send({
        error: 'Validation failed.',
        details: err.validation,
      });
    }

    // Hide internal system details in production
    const isProd = process.env.NODE_ENV === 'production';
    return reply.status(statusCode).send({
      error: statusCode === 500
        ? 'An unexpected error occurred. Please contact administration.'
        : err.message,
      ...(isProd ? {} : { stack: err.stack }),
    });
  });

  return app;
};
