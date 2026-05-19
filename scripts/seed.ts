/**
 * Seed script — run once after migration:
 *   npm run seed
 */
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const db = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  console.log('🌱 Seeding database…');

  // ── Admin user ────────────────────────────────────────────────────────────
  const adminEmail    = process.env.ADMIN_EMAIL    ?? 'admin@slbooking.com';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin@1234!';
  const hash = await bcrypt.hash(adminPassword, 12);

  const { rows: [existing] } = await db.query(
    'SELECT id FROM users WHERE email = $1',
    [adminEmail],
  );

  if (!existing) {
    const { rows: [admin] } = await db.query(
      `INSERT INTO users (email, password_hash, role, is_verified)
       VALUES ($1, $2, 'admin', true)
       RETURNING id`,
      [adminEmail, hash],
    );
    await db.query(
      `INSERT INTO profiles (id, name) VALUES ($1, 'SLbooking Admin')`,
      [admin.id],
    );
    console.log(`✅ Admin created: ${adminEmail}`);
  } else {
    console.log(`ℹ️  Admin already exists: ${adminEmail}`);
  }

  // ── Ad packages ───────────────────────────────────────────────────────────
  const packages = [
    { name: 'Basic 7-Day',      category: null,      days: 7,   price: 500,   featured: false },
    { name: 'Standard 15-Day',  category: null,      days: 15,  price: 1000,  featured: false },
    { name: 'Premium 30-Day',   category: null,      days: 30,  price: 1800,  featured: false },
    { name: 'Featured 30-Day',  category: null,      days: 30,  price: 3500,  featured: true  },
    { name: 'Tutoring 6-Month', category: 'tutoring', days: 180, price: 5000,  featured: false },
    { name: 'Tutoring 1-Year',  category: 'tutoring', days: 365, price: 8500,  featured: true  },
  ];

  for (const pkg of packages) {
    const { rows: [ex] } = await db.query(
      'SELECT id FROM ad_packages WHERE name = $1',
      [pkg.name],
    );
    if (!ex) {
      await db.query(
        `INSERT INTO ad_packages (name, category, duration_days, price_lkr, is_featured, is_active)
         VALUES ($1, $2, $3, $4, $5, true)`,
        [pkg.name, pkg.category, pkg.days, pkg.price, pkg.featured],
      );
      console.log(`✅ Package: ${pkg.name}`);
    }
  }

  console.log('🎉 Seed complete.');
  await db.end();
}

seed().catch((err) => { console.error(err); process.exit(1); });
