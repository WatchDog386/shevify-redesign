import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const targets = [
  { email: 'admin@gmail.com', password: '123456', full_name: 'Admin User', role: 'reviewer' },
  { email: 'editor@gmail.com', password: '123456', full_name: 'Editor User', role: 'editor' },
];

(async ()=>{
  try {
    // fetch all users (may be paginated; loop if necessary)
    let allUsers = [];
    let page = 0;
    let keep = true;
    while (keep && page < 10) {
      const resp = await supabase.auth.admin.listUsers({ per_page: 100, page });
      const users = resp?.data?.users ?? resp?.users ?? [];
      if (users.length === 0) break;
      allUsers = allUsers.concat(users);
      if (users.length < 100) break;
      page++;
    }

    for (const t of targets) {
      const existing = allUsers.find(u => u.email === t.email);
      if (existing) {
        console.log(`Deleting existing auth user ${t.email} id=${existing.id}`);
        await supabase.auth.admin.deleteUser(existing.id);
      }

      console.log(`Creating ${t.email}`);
      const { data, error } = await supabase.auth.admin.createUser({
        email: t.email,
        password: t.password,
        email_confirm: true,
        user_metadata: { full_name: t.full_name, role: t.role },
      });

      if (error) {
        console.error(`Failed to create ${t.email}:`, error.message || error);
      } else {
        console.log(`Created ${t.email} id=${data?.user?.id}`);
        // upsert profile
        const uid = data?.user?.id;
        if (uid) {
          const { error: upErr } = await supabase.from('profiles').upsert({ id: uid, email: t.email, full_name: t.full_name, role: t.role, is_suspended: false }, { onConflict: 'id' });
          if (upErr) console.error('Profile upsert failed', upErr);
        }
      }
    }
  } catch (err) {
    console.error('Unexpected error', err.message ?? err);
  }
})();
