import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { query } from '../../database/db';
import { logAdminAction } from '../utils/audit';
import { formatDateOnly } from '../utils/dates';

// Validation schemas
const blockDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  reason: z.string().max(255).optional().nullable(),
});

const blockTimeSlotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeSlot: z.string().min(1, 'Time slot description is required'),
  reason: z.string().max(255).optional().nullable(),
});

// PUBLIC ENDPOINTS

// 1. Get current availability options and blocked schedules
export const getAvailability = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    // Fetch categories
    const categoriesRes = await query('SELECT id, name, description, duration_minutes FROM appointment_categories ORDER BY id ASC');
    
    // Fetch all future blocked dates (or all blocked dates for simplicity)
    const blockedDatesRes = await query('SELECT id, blocked_date, reason FROM blocked_dates ORDER BY blocked_date ASC');

    // Fetch blocked time slots
    const blockedSlotsRes = await query('SELECT id, blocked_date, time_slot, reason FROM blocked_time_slots ORDER BY blocked_date ASC');

    return reply.send({
      success: true,
      categories: categoriesRes.rows,
      blockedDates: blockedDatesRes.rows.map(row => ({
        id: row.id,
        date: formatDateOnly(row.blocked_date),
        reason: row.reason,
      })),
      blockedTimeSlots: blockedSlotsRes.rows.map(row => ({
        id: row.id,
        date: formatDateOnly(row.blocked_date),
        timeSlot: row.time_slot,
        reason: row.reason,
      })),
    });
  } catch (error) {
    console.error('Error fetching availability details:', error);
    return reply.status(500).send({ error: 'Failed to retrieve availability.' });
  }
};

// ADMIN ENDPOINTS

// 2. Block Date
export const blockDate = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { date, reason } = blockDateSchema.parse(request.body);
    const admin = (request as any).admin;
    const ip = request.ip;

    const res = await query(
      `INSERT INTO blocked_dates (blocked_date, reason)
       VALUES ($1, $2)
       ON CONFLICT (blocked_date) DO UPDATE SET reason = EXCLUDED.reason
       RETURNING *`,
      [date, reason || null]
    );

    await logAdminAction(admin.id, 'BLOCK_DATE', { date, reason }, ip);

    return reply.send({ success: true, blockedDate: res.rows[0] });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error blocking date:', error);
    return reply.status(500).send({ error: 'Failed to block date.' });
  }
};

// 3. Unblock Date
export const unblockDate = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const admin = (request as any).admin;
    const ip = request.ip;

    // Fetch date before deleting for logs
    const findRes = await query('SELECT blocked_date FROM blocked_dates WHERE id = $1', [id]);
    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Blocked date record not found.' });
    }

    const dateStr = formatDateOnly(findRes.rows[0].blocked_date);

    await query('DELETE FROM blocked_dates WHERE id = $1', [id]);

    await logAdminAction(admin.id, 'UNBLOCK_DATE', { date: dateStr }, ip);

    return reply.send({ success: true, message: 'Date unblocked successfully.' });
  } catch (error) {
    console.error('Error unblocking date:', error);
    return reply.status(500).send({ error: 'Failed to unblock date.' });
  }
};

// 4. Block Time Slot
export const blockTimeSlot = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { date, timeSlot, reason } = blockTimeSlotSchema.parse(request.body);
    const admin = (request as any).admin;
    const ip = request.ip;

    const res = await query(
      `INSERT INTO blocked_time_slots (blocked_date, time_slot, reason)
       VALUES ($1, $2, $3)
       ON CONFLICT (blocked_date, time_slot) DO UPDATE SET reason = EXCLUDED.reason
       RETURNING *`,
      [date, timeSlot, reason || null]
    );

    await logAdminAction(admin.id, 'BLOCK_TIME_SLOT', { date, timeSlot, reason }, ip);

    return reply.send({ success: true, blockedTimeSlot: res.rows[0] });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error blocking time slot:', error);
    return reply.status(500).send({ error: 'Failed to block time slot.' });
  }
};

// 5. Unblock Time Slot
export const unblockTimeSlot = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { id } = request.params as { id: string };
    const admin = (request as any).admin;
    const ip = request.ip;

    const findRes = await query('SELECT blocked_date, time_slot FROM blocked_time_slots WHERE id = $1', [id]);
    if (findRes.rowCount === 0) {
      return reply.status(404).send({ error: 'Blocked time slot record not found.' });
    }

    const { blocked_date, time_slot } = findRes.rows[0];
    const dateStr = formatDateOnly(blocked_date);

    await query('DELETE FROM blocked_time_slots WHERE id = $1', [id]);

    await logAdminAction(admin.id, 'UNBLOCK_TIME_SLOT', { date: dateStr, timeSlot: time_slot }, ip);

    return reply.send({ success: true, message: 'Time slot unblocked successfully.' });
  } catch (error) {
    console.error('Error unblocking time slot:', error);
    return reply.status(500).send({ error: 'Failed to unblock time slot.' });
  }
};
