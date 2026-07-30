import { FastifyInstance } from 'fastify';
import { adminAuth } from '../../middlewares/auth';
import {
  getAdminSocialLinks,
  getPublicSocialLinks,
  updateSocialLinks,
} from './socials.controller';

export async function publicSocialsRoutes(fastify: FastifyInstance) {
  fastify.get('/', getPublicSocialLinks);
}

export async function adminSocialsRoutes(fastify: FastifyInstance) {
  fastify.addHook('preValidation', adminAuth);

  fastify.get('/', getAdminSocialLinks);
  fastify.patch('/', updateSocialLinks);
}
