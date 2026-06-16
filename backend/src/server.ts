import bcrypt from 'bcryptjs';
import { buildApp } from './app';
import { env } from './config/env';
import { testConnection, query } from './database/db';

const seedDatabase = async () => {
  try {
    console.log('Checking database seeding requirements...');

    const adminCheck = await query('SELECT COUNT(*) FROM admins');
    const adminCount = parseInt(adminCheck.rows[0].count || '0', 10);

    if (adminCount === 0) {
      console.log('Seeding default admin user...');
      const passwordHash = await bcrypt.hash(env.DEFAULT_ADMIN_PASSWORD, 10);

      await query(
        `INSERT INTO admins (username, password_hash, email)
         VALUES ($1, $2, $3)`,
        [env.DEFAULT_ADMIN_USERNAME, passwordHash, env.DEFAULT_ADMIN_EMAIL]
      );
      console.log(`Default admin account created (Username: ${env.DEFAULT_ADMIN_USERNAME}).`);
    } else {
      console.log('Admin user already exists. Skipping admin seeding.');
    }

    const categoryCheck = await query('SELECT COUNT(*) FROM appointment_categories');
    const categoryCount = parseInt(categoryCheck.rows[0].count || '0', 10);

    if (categoryCount === 0) {
      console.log('Seeding default appointment categories...');

      const defaultCategories = [
        { name: 'Initial Consultation', desc: 'First meeting to explore business opportunities and fit.', duration: 45 },
        { name: 'Strategy Advisory', desc: 'Detailed business planning and executive guidance session.', duration: 60 },
        { name: 'General Business Inquiry', desc: 'Quick discussion regarding general partnerships or projects.', duration: 30 },
        { name: 'Formal Advisory Board', desc: 'Scheduled meeting for corporate board and advisory commitments.', duration: 90 },
      ];

      for (const cat of defaultCategories) {
        await query(
          `INSERT INTO appointment_categories (name, description, duration_minutes)
           VALUES ($1, $2, $3)`,
          [cat.name, cat.desc, cat.duration]
        );
      }
      console.log('Default appointment categories seeded.');
    } else {
      console.log('Appointment categories already exist. Skipping category seeding.');
    }
  } catch (error) {
    console.error('Database seeding failed:', error);
  }
};

const startServer = async () => {
  const app = buildApp();

  try {
    await testConnection();
    await seedDatabase();

    await app.listen({
      port: env.PORT,
      host: env.HOST,
    });

    console.log(`Server is listening at http://${env.HOST}:${env.PORT}`);
    console.log(`Health check: http://${env.HOST}:${env.PORT}/api/health`);
  } catch (error) {
    console.error('Failed to start booking server:', error);
    process.exit(1);
  }
};

startServer();
