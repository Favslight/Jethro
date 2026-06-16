import { query } from '../../database/db';

export const logAdminAction = async (
  adminId: string | null,
  action: string,
  details: any,
  ipAddress: string = 'unknown'
) => {
  try {
    await query(
      `INSERT INTO audit_logs (admin_id, action, details, ip_address)
       VALUES ($1, $2, $3, $4)`,
      [adminId, action, JSON.stringify(details), ipAddress]
    );
  } catch (error) {
    console.error('Failed to log admin action to database:', error);
  }
};
