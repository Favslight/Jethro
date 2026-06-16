import { FastifyInstance } from 'fastify';
import { loginHandler, logoutHandler, meHandler } from './auth.controller';
import { adminAuth } from '../../middlewares/auth';

export default async function authRoutes(fastify: FastifyInstance) {
  // Login endpoint - rate limited inside app configuration
  fastify.post('/login', loginHandler);

  // Logout endpoint
  fastify.post('/logout', { preValidation: [adminAuth] }, logoutHandler);

  // Get current admin user info
  fastify.get('/me', { preValidation: [adminAuth] }, meHandler);
}
