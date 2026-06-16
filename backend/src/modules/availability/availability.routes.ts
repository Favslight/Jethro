import { FastifyInstance } from 'fastify';
import {
  getAvailability,
  blockDate,
  unblockDate,
  blockTimeSlot,
  unblockTimeSlot,
} from './availability.controller';
import { adminAuth } from '../../middlewares/auth';

// Public Availability Routes Plugin
export async function publicAvailabilityRoutes(fastify: FastifyInstance) {
  fastify.get('/', getAvailability);
}

// Admin Availability Routes Plugin
export async function adminAvailabilityRoutes(fastify: FastifyInstance) {
  // Apply admin authorization check to all routes in this plugin
  fastify.addHook('preValidation', adminAuth);

  // Blocked Dates
  fastify.post('/blocked-dates', blockDate);
  fastify.delete('/blocked-dates/:id', unblockDate);

  // Blocked Time Slots
  fastify.post('/blocked-time-slots', blockTimeSlot);
  fastify.delete('/blocked-time-slots/:id', unblockTimeSlot);
}
