import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

(async () => {
  try {
    const q = `update auth.users set encrypted_password = crypt('123456', gen_salt('bf')) where email in ('admin@gmail.com','editor@gmail.com','user@gmail.com');`;
    console.log('Running SQL to set encrypted_password for test users...');
    const res = await supabase.rpc('sql', { q });
    console.log('Result:', res);
  } catch (err) {
    console.error('Error running SQL:', err);
  }
})();
