import { FastifyInstance } from 'fastify';
import { getDashboardStats, getDashboardCalendar } from './dashboard.controller';
import { adminAuth } from '../../middlewares/auth';

export default async function dashboardRoutes(fastify: FastifyInstance) {
  // Apply admin authorization check to all dashboard routes
  fastify.addHook('preValidation', adminAuth);

  // Statistics
  fastify.get('/stats', getDashboardStats);

  // Calendar
  fastify.get('/calendar', getDashboardCalendar);
}
