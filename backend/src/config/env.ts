import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const emailAddressSchema = z.string().email();
const resendSenderSchema = z.string().refine((value) => {
  const sender = value.trim();
  const displayNameMatch = sender.match(/^.+<(.+)>$/);
  const emailAddress = displayNameMatch ? displayNameMatch[1].trim() : sender;

  return emailAddressSchema.safeParse(emailAddress).success;
}, 'SENDER_EMAIL must be a valid email address or Resend sender format like "Jethro Appointments <noreply@domain.com>"');

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string({
    required_error: 'DATABASE_URL is required (Supabase connection string)',
  }),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET must be at least 8 characters long'),
  COOKIE_SECRET: z.string().min(8, 'COOKIE_SECRET must be at least 8 characters long'),
  RESEND_API_KEY: z.string().min(1, 'RESEND_API_KEY is required'),
  SENDER_EMAIL: resendSenderSchema,
  DEFAULT_ADMIN_USERNAME: z.string().min(3, 'DEFAULT_ADMIN_USERNAME must be at least 3 characters'),
  DEFAULT_ADMIN_PASSWORD: z.string().min(6, 'DEFAULT_ADMIN_PASSWORD must be at least 6 characters'),
  DEFAULT_ADMIN_EMAIL: z.string().email('DEFAULT_ADMIN_EMAIL must be a valid email address'),
  FRONTEND_URL: z.string().url('FRONTEND_URL must be a valid URL'),
});

const parseEnv = () => {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('Invalid environment configuration:');
    console.error(JSON.stringify(result.error.format(), null, 2));
    process.exit(1);
  }

  return result.data;
};

export const env = parseEnv();
