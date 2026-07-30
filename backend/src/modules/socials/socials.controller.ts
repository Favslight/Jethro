import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { query } from '../../database/db';
import { logAdminAction } from '../utils/audit';

const platforms = ['facebook', 'instagram', 'x', 'tiktok'] as const;

const socialLinkSchema = z.object({
  platform: z.enum(platforms),
  url: z.string().trim().url('Enter a valid URL.').or(z.literal('')),
  is_active: z.boolean().optional(),
});

const updateSocialLinksSchema = z.object({
  links: z.array(socialLinkSchema).min(1),
});

const ensureSocialLinks = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS social_links (
      platform VARCHAR(30) PRIMARY KEY,
      url TEXT NOT NULL DEFAULT '',
      is_active BOOLEAN DEFAULT TRUE NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await query(
    `INSERT INTO social_links (platform, url, is_active)
     SELECT platform, '', TRUE
     FROM unnest($1::text[]) AS platform
     ON CONFLICT (platform) DO NOTHING`,
    [[...platforms]]
  );
};

const getLinks = async (admin = false) => {
  await ensureSocialLinks();
  const res = await query(
    `SELECT platform, url, is_active, updated_at
     FROM social_links
     WHERE $1::boolean OR (is_active = TRUE AND url <> '')
     ORDER BY array_position($2::text[], platform)`,
    [admin, [...platforms]]
  );

  return res.rows;
};

export const getPublicSocialLinks = async (_request: FastifyRequest, reply: FastifyReply) => {
  try {
    const links = await getLinks(false);
    return reply.send({ success: true, links });
  } catch (error) {
    console.error('Error fetching social links:', error);
    return reply.status(500).send({ error: 'Failed to retrieve social links.' });
  }
};

export const getAdminSocialLinks = async (_request: FastifyRequest, reply: FastifyReply) => {
  try {
    const links = await getLinks(true);
    return reply.send({ success: true, links });
  } catch (error) {
    console.error('Error fetching admin social links:', error);
    return reply.status(500).send({ error: 'Failed to retrieve social link settings.' });
  }
};

export const updateSocialLinks = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const { links } = updateSocialLinksSchema.parse(request.body);
    const admin = (request as any).admin;
    const ip = request.ip;

    await ensureSocialLinks();

    for (const link of links) {
      await query(
        `INSERT INTO social_links (platform, url, is_active, updated_at)
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
         ON CONFLICT (platform)
         DO UPDATE SET url = EXCLUDED.url, is_active = EXCLUDED.is_active, updated_at = CURRENT_TIMESTAMP`,
        [link.platform, link.url, link.is_active ?? true]
      );
    }

    await logAdminAction(admin.id, 'UPDATE_SOCIAL_LINKS', { platforms: links.map((link) => link.platform) }, ip);

    const updated = await getLinks(true);
    return reply.send({ success: true, links: updated });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors[0].message });
    }
    console.error('Error updating social links:', error);
    return reply.status(500).send({ error: 'Failed to update social links.' });
  }
};
