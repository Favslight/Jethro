import { FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'crypto';
import { z } from 'zod';
import { query } from '../../database/db';
import { generateOTP, verifyOTP } from '../otp/otp.service';
import {
  sendBookingReceivedEmail,
  sendAppointmentApprovedEmail,
  sendAppointmentRejectedEmail,
  sendAppointmentRescheduledEmail,
  sendOTPEmail,
} from '../emails/email.service';
import { logAdminAction } from '../utils/audit';
import { formatDateOnly } from '../utils/dates';

// Secure Alphanumeric Booking ID Generator (Format: JMD-XXXX-XXXX)
export const generateBookingId = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const genPart = (len: number) => {
    let result = '';
    const bytes = crypto.randomBytes(len);
    for (let i = 0; i < len; i++) {
      result += chars[bytes[i] % chars.length];
    }
    return result;
  };
  return `JMD-${genPart(4)}-${genPart(4)}`;
};

// Zod schemas for input validation
const bookingSchema = z.object({
  visitor_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  visitor_email: z.string().email('Invalid email address'),
  visitor_phone: z.string().min(5, 'Phone number must be at least 5 characters').max(30),
  visitor_organization: z.string().max(100).optional().nullable(),
  category_id: z.coerce.number().int().positive('Category is required'),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be in YYYY-MM-DD format'),
  preferred_time_slot: z.string().min(1, 'Preferred time slot is required'),
  message: z.string().max(1000).optional().nullable(),
});

const sendOtpSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
});

const verifyOtpSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  otpCode: z.string().length(6, 'Verification code must be 6 digits'),
});

const rejectSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required').max(500),
});

const rescheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeSlot: z.string().min(1, 'Time slot is required'),
});

// PUBLIC ENDPOINTS

// 1. Submit Booking Request
export const createAppointment = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const body = bookingSchema.parse(request.body);
    const today = formatDateOnly(new Date()) || '';

    // Check if requested date is in the past
    if (body.preferred_date < today) {
      return reply.status(400).send({ error: 'Preferred date cannot be in the past.' });
    }

    // Check if category exists
    const categoryRes = await query('SELECT name FROM appointment_categories WHERE id = $1', [body.category_id]);
    if (categoryRes.rowCount === 0) {
      return reply.status(400).send({ error: 'Selected category does not exist.' });
    }
    const categoryName = categoryRes.rows[0].name;

    // Check if the full date is blocked
    const dateBlockedRes = await query('SELECT 1 FROM blocked_dates WHERE blocked_date = $1', [body.preferred_date]);
    if ((dateBlockedRes.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The requested date is unavailable.' });
    }

    // Check if the specific time slot on that date is blocked
    const slotBlockedRes = await query(
      'SELECT 1 FROM blocked_time_slots WHERE blocked_date = $1 AND time_slot = $2',
      [body.preferred_date, body.preferred_time_slot]
    );
    if ((slotBlockedRes.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The requested time slot is unavailable.' });
    }

    // Check if the slot is already booked (status APPROVED or RESCHEDULED)
    const activeBookingRes = await query(
      `SELECT 1 FROM appointments 
       WHERE status IN ('APPROVED', 'RESCHEDULED') 
         AND (
           (status = 'APPROVED' AND COALESCE(approved_date, preferred_date) = $1 AND COALESCE(approved_time_slot, preferred_time_slot) = $2)
           OR 
           (status = 'RESCHEDULED' AND approved_date = $1 AND approved_time_slot = $2)
         )`,
      [body.preferred_date, body.preferred_time_slot]
    );

    if ((activeBookingRes.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The requested slot is already booked.' });
    }

    // Generate unique non-sequential Booking ID
    let bookingId = generateBookingId();
    let idExists = true;
    while (idExists) {
      const dupCheck = await query('SELECT 1 FROM appointments WHERE booking_id = $1', [bookingId]);
      if (dupCheck.rowCount === 0) {
        idExists = false;
      } else {
        bookingId = generateBookingId();
      }
    }

    // Insert pending appointment
    const insertRes = await query(
      `INSERT INTO appointments (
         booking_id, visitor_name, visitor_email, visitor_phone, 
         visitor_organization, category_id, preferred_date, 
         preferred_time_slot, message, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'PENDING')
       RETURNING id, booking_id, visitor_name, visitor_email, preferred_date, preferred_time_slot`,
      [
        bookingId,
        body.visitor_name,
        body.visitor_email,
        body.visitor_phone,
        body.visitor_organization || null,
        body.category_id,
        body.preferred_date,
        body.preferred_time_slot,
        body.message || null,
      ]
    );

    const newAppointment = insertRes.rows[0];

    // Trigger asynchronous confirmation email
    sendBookingReceivedEmail(
      newAppointment.visitor_email,
      newAppointment.visitor_name,
      newAppointment.booking_id,
      categoryName,
      body.preferred_date,
      body.preferred_time_slot
    ).catch(err => console.error('Failed to send confirmation email', err));

    return reply.status(201).send({
      success: true,
      message: 'Booking request submitted successfully.',
      booking: {
        booking_id: newAppointment.booking_id,
        visitor_name: newAppointment.visitor_name,
        preferred_date: newAppointment.preferred_date,
        preferred_time_slot: newAppointment.preferred_time_slot,
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error creating appointment:', error);
    return reply.status(500).send({ error: 'Internal server error while processing booking.' });
  }
};

// 2. Request OTP for status tracking
export const sendTrackingOtp = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { bookingId } = sendOtpSchema.parse(request.body);

    // Look up appointment
    const appRes = await query(
      'SELECT visitor_name, visitor_email FROM appointments WHERE booking_id = $1 LIMIT 1',
      [bookingId]
    );

    if (appRes.rowCount === 0) {
      return reply.status(404).send({ error: 'No booking request matches this Booking ID.' });
    }

    const { visitor_name, visitor_email } = appRes.rows[0];

    // Generate security code
    const otp = await generateOTP(bookingId);

    // Send code to email
    await sendOTPEmail(visitor_email, visitor_name, otp);

    return reply.send({
      success: true,
      message: 'A 6-digit verification code has been sent to the email address registered with this booking.',
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error sending tracking OTP:', error);
    return reply.status(500).send({ error: 'Internal server error while generating verification code.' });
  }
};

// 3. Verify OTP code
export const verifyTrackingOtp = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { bookingId, otpCode } = verifyOtpSchema.parse(request.body);

    const verification = await verifyOTP(bookingId, otpCode);

    if (!verification.success) {
      return reply.status(400).send({ error: verification.message });
    }

    // Generate short-lived verification JWT
    const token = request.server.jwt.sign({ bookingId }, { expiresIn: '1h' });

    const isProduction = process.env.NODE_ENV === 'production';

    // Set tracker session cookie
    reply.setCookie('tracker_token', token, {
      path: '/',
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 3600, // 1 hour
    });

    // Fetch appointment status details to return on success
    const detailsRes = await query(
      `SELECT a.booking_id, a.visitor_name, a.visitor_email, a.status, 
              a.preferred_date, a.preferred_time_slot, 
              a.approved_date, a.approved_time_slot, 
              a.rejection_reason, c.name as category_name
       FROM appointments a
       LEFT JOIN appointment_categories c ON a.category_id = c.id
       WHERE a.booking_id = $1 
       LIMIT 1`,
      [bookingId]
    );

    return reply.send({
      success: true,
      token,
      appointment: detailsRes.rows[0],
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error verifying OTP:', error);
    return reply.status(500).send({ error: 'Internal server error during OTP verification.' });
  }
};

// 4. View Tracking Status (Protected by Tracker JWT)
export const getTrackingDetails = async (request: FastifyRequest, reply: FastifyReply) => {
  const { bookingId: paramBookingId } = request.params as { bookingId: string };
  const tracker = (request as any).tracker;

  // Enforce tracker matches URL parameters
  if (tracker.bookingId.toUpperCase() !== paramBookingId.toUpperCase()) {
    return reply.status(403).send({ error: 'Access denied. Tracker token mismatch.' });
  }

  try {
    const detailsRes = await query(
      `SELECT a.booking_id, a.visitor_name, a.visitor_email, a.status, 
              a.preferred_date, a.preferred_time_slot, 
              a.approved_date, a.approved_time_slot, 
              a.rejection_reason, c.name as category_name
       FROM appointments a
       LEFT JOIN appointment_categories c ON a.category_id = c.id
       WHERE a.booking_id = $1 
       LIMIT 1`,
      [tracker.bookingId]
    );

    if (detailsRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment details not found.' });
    }

    return reply.send({
      success: true,
      appointment: detailsRes.rows[0],
    });
  } catch (error) {
    console.error('Error loading tracking details:', error);
    return reply.status(500).send({ error: 'Internal server error while loading status.' });
  }
};

// ADMIN ENDPOINTS

// 5. List all appointments
export const getAdminAppointments = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { status, category, date, search } = request.query as {
      status?: string;
      category?: string;
      date?: string;
      search?: string;
    };

    let sql = `
      SELECT a.id, a.booking_id, a.visitor_name, a.visitor_email, 
             a.visitor_organization, a.preferred_date, a.preferred_time_slot, 
             a.approved_date, a.approved_time_slot, a.status, c.name as category_name
      FROM appointments a
      LEFT JOIN appointment_categories c ON a.category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCounter = 1;

    if (status) {
      sql += ` AND a.status = $${paramCounter++}`;
      params.push(status.toUpperCase());
    }

    if (category) {
      sql += ` AND a.category_id = $${paramCounter++}`;
      params.push(parseInt(category));
    }

    if (date) {
      sql += ` AND (a.preferred_date = $${paramCounter} OR a.approved_date = $${paramCounter})`;
      paramCounter++;
      params.push(date);
    }

    if (search) {
      sql += ` AND (a.booking_id ILIKE $${paramCounter} OR a.visitor_name ILIKE $${paramCounter} OR a.visitor_email ILIKE $${paramCounter} OR a.visitor_organization ILIKE $${paramCounter})`;
      paramCounter++;
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY a.created_at DESC';

    const result = await query(sql, params);
    return reply.send({ success: true, count: result.rowCount, appointments: result.rows });
  } catch (error) {
    console.error('Error fetching admin appointments:', error);
    return reply.status(500).send({ error: 'Failed to fetch appointments.' });
  }
};

// 6. Detailed view of single appointment
export const getAdminAppointmentDetail = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };

    const detailsRes = await query(
      `SELECT a.*, c.name as category_name
       FROM appointments a
       LEFT JOIN appointment_categories c ON a.category_id = c.id
       WHERE a.id = $1 
       LIMIT 1`,
      [id]
    );

    if (detailsRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const appointment = detailsRes.rows[0];

    // Fetch visitor history (other appointments with same email)
    const historyRes = await query(
      `SELECT id, booking_id, preferred_date, status, created_at
       FROM appointments
       WHERE visitor_email = $1 AND id != $2
       ORDER BY created_at DESC`,
      [appointment.visitor_email, id]
    );

    return reply.send({
      success: true,
      appointment,
      history: historyRes.rows,
    });
  } catch (error) {
    console.error('Error loading appointment detail:', error);
    return reply.status(500).send({ error: 'Failed to load details.' });
  }
};

// 7. Approve Appointment
export const approveAppointment = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query(
      'SELECT booking_id, visitor_name, visitor_email, preferred_date, preferred_time_slot, status FROM appointments WHERE id = $1',
      [id]
    );

    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const app = findRes.rows[0];

    // Approve the appointment
    const updateRes = await query(
      `UPDATE appointments
       SET status = 'APPROVED', 
           approved_date = COALESCE(approved_date, preferred_date),
           approved_time_slot = COALESCE(approved_time_slot, preferred_time_slot),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    const updated = updateRes.rows[0];

    // Audit Log
    await logAdminAction(admin.id, 'APPROVE_APPOINTMENT', { appointmentId: id, bookingId: app.booking_id }, ip);

    // Send Approval Email
    sendAppointmentApprovedEmail(
      updated.visitor_email,
      updated.visitor_name,
      updated.booking_id,
      formatDateOnly(updated.approved_date) || app.preferred_date,
      updated.approved_time_slot
    ).catch(err => console.error('Failed to send approval email', err));

    return reply.send({ success: true, appointment: updated });
  } catch (error) {
    console.error('Error approving appointment:', error);
    return reply.status(500).send({ error: 'Failed to approve appointment.' });
  }
};

// 8. Reject Appointment
export const rejectAppointment = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const { reason } = rejectSchema.parse(request.body);
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query(
      'SELECT booking_id, visitor_name, visitor_email FROM appointments WHERE id = $1',
      [id]
    );

    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const app = findRes.rows[0];

    // Update appointment
    const updateRes = await query(
      `UPDATE appointments
       SET status = 'REJECTED',
           rejection_reason = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id, reason]
    );

    const updated = updateRes.rows[0];

    // Audit Log
    await logAdminAction(admin.id, 'REJECT_APPOINTMENT', { appointmentId: id, bookingId: app.booking_id, reason }, ip);

    // Send Rejection Email
    sendAppointmentRejectedEmail(updated.visitor_email, updated.visitor_name, updated.booking_id, reason).catch(err =>
      console.error('Failed to send rejection email', err)
    );

    return reply.send({ success: true, appointment: updated });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error rejecting appointment:', error);
    return reply.status(500).send({ error: 'Failed to reject appointment.' });
  }
};

// 9. Reschedule Appointment
export const rescheduleAppointment = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const { date, timeSlot } = rescheduleSchema.parse(request.body);
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query(
      'SELECT booking_id, visitor_name, visitor_email, status FROM appointments WHERE id = $1',
      [id]
    );

    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const app = findRes.rows[0];

    // Check availability of the rescheduled date/slot (exclude this booking itself from conflict)
    const conflictRes = await query(
      `SELECT 1 FROM appointments
       WHERE status IN ('APPROVED', 'RESCHEDULED')
         AND id != $1
         AND (
           (status = 'APPROVED' AND COALESCE(approved_date, preferred_date) = $2 AND COALESCE(approved_time_slot, preferred_time_slot) = $3)
           OR
           (status = 'RESCHEDULED' AND approved_date = $2 AND approved_time_slot = $3)
         )`,
      [id, date, timeSlot]
    );

    if ((conflictRes.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The requested rescheduled slot is already booked.' });
    }

    // Check if slot or date is blocked
    const dateBlocked = await query('SELECT 1 FROM blocked_dates WHERE blocked_date = $1', [date]);
    if ((dateBlocked.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The rescheduled date is blocked/unavailable.' });
    }

    const slotBlocked = await query(
      'SELECT 1 FROM blocked_time_slots WHERE blocked_date = $1 AND time_slot = $2',
      [date, timeSlot]
    );
    if ((slotBlocked.rowCount ?? 0) > 0) {
      return reply.status(400).send({ error: 'The rescheduled time slot is blocked/unavailable.' });
    }

    // Update appointment
    const updateRes = await query(
      `UPDATE appointments
       SET status = 'RESCHEDULED',
           approved_date = $2,
           approved_time_slot = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id, date, timeSlot]
    );

    const updated = updateRes.rows[0];

    // Audit Log
    await logAdminAction(
      admin.id,
      'RESCHEDULE_APPOINTMENT',
      { appointmentId: id, bookingId: app.booking_id, newDate: date, newTimeSlot: timeSlot },
      ip
    );

    // Send Rescheduled Email
    sendAppointmentRescheduledEmail(updated.visitor_email, updated.visitor_name, updated.booking_id, date, timeSlot).catch(
      err => console.error('Failed to send rescheduling email', err)
    );

    return reply.send({ success: true, appointment: updated });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error rescheduling appointment:', error);
    return reply.status(500).send({ error: 'Failed to reschedule appointment.' });
  }
};

// 10. Mark Completed
export const markCompleted = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query('SELECT booking_id FROM appointments WHERE id = $1', [id]);
    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const updateRes = await query(
      `UPDATE appointments
       SET status = 'COMPLETED', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    await logAdminAction(admin.id, 'MARK_COMPLETED', { appointmentId: id, bookingId: findRes.rows[0].booking_id }, ip);

    return reply.send({ success: true, appointment: updateRes.rows[0] });
  } catch (error) {
    console.error('Error completing appointment:', error);
    return reply.status(500).send({ error: 'Failed to mark completed.' });
  }
};

// 11. Mark Missed
export const markMissed = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query('SELECT booking_id FROM appointments WHERE id = $1', [id]);
    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Appointment not found.' });
    }

    const updateRes = await query(
      `UPDATE appointments
       SET status = 'MISSED', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    await logAdminAction(admin.id, 'MARK_MISSED', { appointmentId: id, bookingId: findRes.rows[0].booking_id }, ip);

    return reply.send({ success: true, appointment: updateRes.rows[0] });
  } catch (error) {
    console.error('Error marking appointment missed:', error);
    return reply.status(500).send({ error: 'Failed to mark missed.' });
  }
};
