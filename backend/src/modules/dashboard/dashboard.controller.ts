import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { query } from '../../database/db';
import { formatDateOnly } from '../utils/dates';

const calendarQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD'),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD'),
});

// 1. Get Administrative Analytics Stats
export const getDashboardStats = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const statsRes = await query(`
      SELECT 
        COUNT(*) as total_requests,
        COUNT(CASE WHEN status = 'PENDING' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'APPROVED' THEN 1 END) as approved,
        COUNT(CASE WHEN status = 'REJECTED' THEN 1 END) as rejected,
        COUNT(CASE WHEN status = 'RESCHEDULED' THEN 1 END) as rescheduled,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'MISSED' THEN 1 END) as missed
      FROM appointments
    `);

    const stats = statsRes.rows[0];

    // Get recent appointments (last 5)
    const recentRes = await query(`
      SELECT a.id, a.booking_id, a.visitor_name, a.visitor_email, a.status, 
             a.preferred_date, a.preferred_time_slot, c.name as category_name, a.created_at
      FROM appointments a
      LEFT JOIN appointment_categories c ON a.category_id = c.id
      ORDER BY a.created_at DESC
      LIMIT 5
    `);

    return reply.send({
      success: true,
      stats: {
        total: parseInt(stats.total_requests || '0'),
        pending: parseInt(stats.pending || '0'),
        approved: parseInt(stats.approved || '0'),
        rejected: parseInt(stats.rejected || '0'),
        rescheduled: parseInt(stats.rescheduled || '0'),
        completed: parseInt(stats.completed || '0'),
        missed: parseInt(stats.missed || '0'),
      },
      recentAppointments: recentRes.rows,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return reply.status(500).send({ error: 'Failed to fetch analytics stats.' });
  }
};

// 2. Get Dashboard Calendar Events (Appointments + Blocks)
export const getDashboardCalendar = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { start, end } = calendarQuerySchema.parse(request.query);

    // Fetch all active appointments in range
    const appointmentsRes = await query(
      `SELECT a.id, a.booking_id, a.visitor_name, a.visitor_email, a.visitor_phone,
              a.visitor_organization, a.message, a.status, 
              a.preferred_date, a.preferred_time_slot, 
              a.approved_date, a.approved_time_slot, 
              c.name as category_name
       FROM appointments a
       LEFT JOIN appointment_categories c ON a.category_id = c.id
       WHERE a.status IN ('PENDING', 'APPROVED', 'RESCHEDULED', 'COMPLETED')
         AND (
           (a.status = 'PENDING' AND a.preferred_date BETWEEN $1 AND $2)
           OR
           (a.status IN ('APPROVED', 'RESCHEDULED', 'COMPLETED') AND COALESCE(a.approved_date, a.preferred_date) BETWEEN $1 AND $2)
         )`,
      [start, end]
    );

    // Fetch blocked dates in range
    const blockedDatesRes = await query(
      `SELECT id, blocked_date, reason 
       FROM blocked_dates 
       WHERE blocked_date BETWEEN $1 AND $2`,
      [start, end]
    );

    // Fetch blocked slots in range
    const blockedSlotsRes = await query(
      `SELECT id, blocked_date, time_slot, reason 
       FROM blocked_time_slots 
       WHERE blocked_date BETWEEN $1 AND $2`,
      [start, end]
    );

    // Format results to be JSON friendly
    const appointments = appointmentsRes.rows.map(row => ({
      id: row.id,
      bookingId: row.booking_id,
      visitorName: row.visitor_name,
      visitorEmail: row.visitor_email,
      visitorPhone: row.visitor_phone,
      visitorOrganization: row.visitor_organization,
      message: row.message,
      status: row.status,
      date: formatDateOnly(row.status === 'PENDING' ? row.preferred_date : (row.approved_date || row.preferred_date)),
      timeSlot: row.status === 'PENDING' ? row.preferred_time_slot : (row.approved_time_slot || row.preferred_time_slot),
      categoryName: row.category_name,
    }));

    const blockedDates = blockedDatesRes.rows.map(row => ({
      id: row.id,
      date: formatDateOnly(row.blocked_date),
      reason: row.reason,
    }));

    const blockedTimeSlots = blockedSlotsRes.rows.map(row => ({
      id: row.id,
      date: formatDateOnly(row.blocked_date),
      timeSlot: row.time_slot,
      reason: row.reason,
    }));

    return reply.send({
      success: true,
      appointments,
      blockedDates,
      blockedTimeSlots,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error fetching calendar details:', error);
    return reply.status(500).send({ error: 'Failed to fetch calendar entries.' });
  }
};

export const getEmailLogs = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const result = await query(`
      SELECT id, recipient, email_type, status, resend_id, error_message, sent_at
      FROM email_logs
      ORDER BY sent_at DESC
      LIMIT 100
    `);

    return reply.send({
      success: true,
      logs: result.rows,
    });
  } catch (error) {
    console.error('Error fetching email logs:', error);
    return reply.status(500).send({ error: 'Failed to fetch email logs.' });
  }
};

export const getAuditLogs = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const result = await query(`
      SELECT l.id, l.admin_id, a.username AS admin_username, l.action, l.details, l.ip_address, l.created_at
      FROM audit_logs l
      LEFT JOIN admins a ON l.admin_id = a.id
      ORDER BY l.created_at DESC
      LIMIT 100
    `);

    return reply.send({
      success: true,
      logs: result.rows,
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return reply.status(500).send({ error: 'Failed to fetch audit logs.' });
  }
};
