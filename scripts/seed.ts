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
    { name: 'Rental 1 Month',       category: 'rental',          duration_days: 30,  price_lkr: 400,  is_featured: false },
    { name: 'Rental 2 Months',      category: 'rental',          duration_days: 60,  price_lkr: 600,  is_featured: false },
    { name: 'Rental 6 Months',      category: 'rental',          duration_days: 180, price_lkr: 1000, is_featured: false },
    { name: 'Rental 12 Months',     category: 'rental',          duration_days: 365, price_lkr: 1500, is_featured: false },
    { name: 'Lifestyle 1 Month',    category: 'lifestyle',       duration_days: 30,  price_lkr: 400,  is_featured: false },
    { name: 'Lifestyle 2 Months',   category: 'lifestyle',       duration_days: 60,  price_lkr: 600,  is_featured: false },
    { name: 'Lifestyle 6 Months',   category: 'lifestyle',       duration_days: 180, price_lkr: 1000, is_featured: false },
    { name: 'Lifestyle 12 Months',  category: 'lifestyle',       duration_days: 365, price_lkr: 1500, is_featured: false },
    { name: 'Business 6 Months',    category: 'business',        duration_days: 180, price_lkr: 1500, is_featured: false },
    { name: 'Business 12 Months',   category: 'business',        duration_days: 365, price_lkr: 3000, is_featured: false },
    { name: 'Land 1 Month',         category: 'land',            duration_days: 30,  price_lkr: 1000, is_featured: false },
    { name: 'Land 2 Months',        category: 'land',            duration_days: 60,  price_lkr: 1500, is_featured: false },
    { name: 'Land 3 Months',        category: 'land',            duration_days: 90,  price_lkr: 2000, is_featured: false },
    { name: 'Land 6 Months',        category: 'land',            duration_days: 180, price_lkr: 3000, is_featured: false },
    { name: 'Image Ad 7 Days',      category: 'sponsored_image', duration_days: 7,   price_lkr: 500,  is_featured: false },
    { name: 'Image Ad 14 Days',     category: 'sponsored_image', duration_days: 14,  price_lkr: 1000, is_featured: false },
    { name: 'Video Ad 7 Days',      category: 'sponsored_video', duration_days: 7,   price_lkr: 1000, is_featured: false },
    { name: 'Video Ad 14 Days',     category: 'sponsored_video', duration_days: 14,  price_lkr: 1500, is_featured: false },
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
