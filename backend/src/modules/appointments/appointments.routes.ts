import { FastifyInstance } from 'fastify';
import {
  createAppointment,
  sendTrackingOtp,
  verifyTrackingOtp,
  getTrackingDetails,
  getAdminAppointments,
  getAdminAppointmentDetail,
  approveAppointment,
  rejectAppointment,
  rescheduleAppointment,
  markCompleted,
  markMissed,
} from './appointments.controller';
import { adminAuth, trackerAuth } from '../../middlewares/auth';

// Public Appointments Routes Plugin
export async function publicAppointmentsRoutes(fastify: FastifyInstance) {
  // Submit new booking
  fastify.post('/', createAppointment);

  // OTP Management
  fastify.post('/send-otp', sendTrackingOtp);
  fastify.post('/verify-otp', verifyTrackingOtp);

  // Tracking Details
  fastify.get('/track/:bookingId', { preValidation: [trackerAuth] }, getTrackingDetails);
}

// Admin Appointments Routes Plugin
export async function adminAppointmentsRoutes(fastify: FastifyInstance) {
  // Apply admin authorization check to all routes inside this block
  fastify.addHook('preValidation', adminAuth);

  // List & Detail
  fastify.get('/', getAdminAppointments);
  fastify.get('/:id', getAdminAppointmentDetail);

  // State Transitions
  fastify.patch('/:id/approve', approveAppointment);
  fastify.patch('/:id/reject', rejectAppointment);
  fastify.patch('/:id/reschedule', rescheduleAppointment);
  fastify.patch('/:id/mark-completed', markCompleted);
  fastify.patch('/:id/mark-missed', markMissed);
}
