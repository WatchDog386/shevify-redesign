import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const anon = process.env.SUPABASE_ANON_KEY;
if (!url || !anon) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in backend/.env');
  process.exit(1);
}
const supabase = createClient(url, anon);

const users = [
  { email: 'admin@gmail.com', password: '123456' },
  { email: 'editor@gmail.com', password: '123456' },
  { email: 'user@gmail.com', password: '123456' },
];

(async ()=>{
  for (const u of users) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: u.email, password: u.password });
      if (error) {
        console.log(`${u.email}: SIGNIN FAILED -`, error.message || error);
      } else if (!data?.user) {
        console.log(`${u.email}: SIGNIN FAILED - no user returned`);
      } else {
        console.log(`${u.email}: SIGNIN OK id=${data.user.id}`);
      }
    } catch (err) {
      console.error('Unexpected error', err.message ?? err);
    }
  }
})();
