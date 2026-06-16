import { FastifyRequest, FastifyReply } from 'fastify';

// Admin authentication middleware
export const adminAuth = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    // Attempt to retrieve token from HTTP-only cookie first, fallback to Auth header
    let token = request.cookies.admin_token;

    if (!token && request.headers.authorization) {
      const parts = request.headers.authorization.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        token = parts[1];
      }
    }

    if (!token) {
      return reply.status(401).send({ error: 'Unauthorized. Administrative session missing.' });
    }

    // Verify token using fastify-jwt
    const decoded = request.server.jwt.verify(token) as {
      id: string;
      username: string;
      email: string;
      role: 'admin';
    };

    // Attach decoded admin payload to request object
    (request as any).admin = decoded;
  } catch (error) {
    return reply.status(401).send({ error: 'Unauthorized. Session is invalid or expired.' });
  }
};

// Visitor Tracker authentication middleware (validates short-lived tracker JWTs)
export const trackerAuth = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    let token = request.cookies.tracker_token;

    if (!token && request.headers.authorization) {
      const parts = request.headers.authorization.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        token = parts[1];
      }
    }

    if (!token) {
      return reply.status(401).send({ error: 'Unauthorized. Verification required to track booking.' });
    }

    // Verify token using fastify-jwt
    const decoded = request.server.jwt.verify(token) as {
      bookingId: string;
    };

    // Attach verified booking id to request object
    (request as any).tracker = decoded;
  } catch (error) {
    return reply.status(401).send({ error: 'Unauthorized. Tracker session expired. Please verify OTP again.' });
  }
};
