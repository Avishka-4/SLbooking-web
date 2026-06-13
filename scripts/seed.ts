/**
 * Seed script — run once after migrations:
 *   npm run seed
 */
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

async function seed() {
  console.log('🌱 Seeding database…');

  const adminEmail    = process.env.ADMIN_EMAIL    ?? 'slbooking.lk@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin123';

  // ── Admin user (bcrypt + JWT auth, no Supabase Auth) ─────────────────────
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', adminEmail)
    .maybeSingle();

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  if (!existing) {
    const id = randomUUID();
    const { error: userErr } = await supabase.from('users').insert({
      id,
      email: adminEmail,
      password_hash: passwordHash,
      role: 'admin',
      is_verified: true,
    });
    if (userErr) {
      console.error('❌ Failed to create admin user:', userErr.message);
    } else {
      await supabase.from('profiles').insert({ id, name: 'SLbooking Admin' });
      console.log(`✅ Admin created: ${adminEmail}`);
    }
  } else {
    await supabase
      .from('users')
      .update({ password_hash: passwordHash, role: 'admin' })
      .eq('email', adminEmail);
    console.log(`✅ Admin password updated: ${adminEmail}`);
  }

  // ── Ad packages ───────────────────────────────────────────────────────────
  const packages = [
    { name: 'Basic 7-Day',      category: null,       duration_days: 7,   price_lkr: 500,  is_featured: false },
    { name: 'Standard 15-Day',  category: null,       duration_days: 15,  price_lkr: 1000, is_featured: false },
    { name: 'Premium 30-Day',   category: null,       duration_days: 30,  price_lkr: 1800, is_featured: false },
    { name: 'Featured 30-Day',  category: null,       duration_days: 30,  price_lkr: 3500, is_featured: true  },
    { name: 'Tutoring 6-Month', category: 'tutoring', duration_days: 180, price_lkr: 5000, is_featured: false },
    { name: 'Tutoring 1-Year',  category: 'tutoring', duration_days: 365, price_lkr: 8500, is_featured: true  },
  ];

  for (const pkg of packages) {
    const { data: ex } = await supabase.from('ad_packages').select('id').eq('name', pkg.name).maybeSingle();
    if (!ex) {
      await supabase.from('ad_packages').insert({ ...pkg, is_active: true });
      console.log(`✅ Package: ${pkg.name}`);
    }
  }

  console.log('🎉 Seed complete.');
}

seed().catch((err) => { console.error(err); process.exit(1); });
