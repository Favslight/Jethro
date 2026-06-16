import { FastifyInstance } from 'fastify';
import { getDashboardStats, getDashboardCalendar, getEmailLogs, getAuditLogs } from './dashboard.controller';
import { adminAuth } from '../../middlewares/auth';

export default async function dashboardRoutes(fastify: FastifyInstance) {
  // Apply admin authorization check to all dashboard routes
  fastify.addHook('preValidation', adminAuth);

  // Statistics
  fastify.get('/stats', getDashboardStats);

  // Calendar
  fastify.get('/calendar', getDashboardCalendar);

  // Logs
  fastify.get('/email-logs', getEmailLogs);
  fastify.get('/audit-logs', getAuditLogs);
}
