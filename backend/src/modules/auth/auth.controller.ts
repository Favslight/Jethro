import { FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../../database/db';
import { logAdminAction } from '../utils/audit';

// Validation Schema
const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const loginHandler = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const ip = request.ip;
    const body = loginSchema.parse(request.body);

    // Look up admin by username
    const res = await query(
      `SELECT id, username, password_hash, email 
       FROM admins 
       WHERE username = $1 OR email = $1 
       LIMIT 1`,
      [body.username]
    );

    if (res.rowCount === 0) {
      return reply.status(401).send({ error: 'Invalid username or password.' });
    }

    const admin = res.rows[0];

    // Verify bcrypt password hash
    const isPasswordValid = await bcrypt.compare(body.password, admin.password_hash);
    if (!isPasswordValid) {
      // Log failed login attempt
      await logAdminAction(null, 'LOGIN_FAILED', { username: body.username }, ip);
      return reply.status(401).send({ error: 'Invalid username or password.' });
    }

    // Generate JWT
    const token = request.server.jwt.sign({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: 'admin',
    });

    const isProduction = process.env.NODE_ENV === 'production';

    // Set secure HTTP-only cookie
    reply.setCookie('admin_token', token, {
      path: '/',
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 24 * 60 * 60, // 24 hours
    });

    // Log successful login
    await logAdminAction(admin.id, 'LOGIN', { username: admin.username }, ip);

    return reply.send({
      success: true,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      },
      token,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Login error:', error);
    return reply.status(500).send({ error: 'Internal server error during authentication.' });
  }
};

export const logoutHandler = async (request: FastifyRequest, reply: FastifyReply) => {
  const admin = (request as any).admin;
  const ip = request.ip;

  if (admin) {
    await logAdminAction(admin.id, 'LOGOUT', { username: admin.username }, ip);
  }

  // Clear token cookie
  reply.clearCookie('admin_token', {
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });

  return reply.send({ success: true, message: 'Logged out successfully.' });
};

export const meHandler = async (request: FastifyRequest, reply: FastifyReply) => {
  const admin = (request as any).admin;
  return reply.send({
    success: true,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
    },
  });
};
