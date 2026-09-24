import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const emails = ['admin@gmail.com','editor@gmail.com','user@gmail.com'];

(async ()=>{
  try {
    // paginate and collect all users (up to some reasonable limit)
    let allUsers = [];
    let page = 0;
    while (page < 20) {
      const resp = await supabase.auth.admin.listUsers({ per_page: 100, page });
      const users = resp?.data?.users ?? resp?.users ?? [];
      if (!users || users.length === 0) break;
      allUsers = allUsers.concat(users);
      if (users.length < 100) break;
      page++;
    }

    for (const email of emails) {
      const found = allUsers.find(u => u.email === email);
      if (found) {
        console.log(`${email}: FOUND id=${found.id} email=${found.email}`);
      } else {
        console.log(`${email}: NOT FOUND`);
      }
    }
  } catch (err) {
    console.error('Error listing users', err.message ?? err);
  }
})();
