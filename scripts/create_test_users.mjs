import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const users = [
  { email: 'admin@gmail.com', password: '123456', full_name: 'Admin User', role: 'reviewer' },
  { email: 'editor@gmail.com', password: '123456', full_name: 'Editor User', role: 'editor' },
  { email: 'user@gmail.com', password: '123456', full_name: 'Test User', role: 'client' },
];

(async () => {
  for (const u of users) {
    try {
      console.log(`Creating ${u.email} ...`);

      // ensure there isn't a conflicting auth.users row (clear any previous manual inserts)
      try {
        await supabase.rpc('sql', { q: `delete from auth.users where email = '${u.email}';` });
      } catch (e) {
        // ignore errors here, we'll attempt admin create anyway
      }

      // Create auth user via admin API
      const { data: createData, error: createError } = await supabase.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: { full_name: u.full_name, role: u.role },
      });

      if (createError) {
        console.warn(`createUser error for ${u.email}:`, createError.message || createError);

        // Try to find an existing user via the admin API and delete it, then retry once
        try {
          const { data: listData, error: listError } = await supabase.auth.admin.listUsers?.({ email: u.email }) ?? { data: null, error: null };
          const existing = listData?.users ? listData.users[0] : null;
          if (existing && existing.id) {
            console.log(`Deleting existing auth user ${existing.id} for ${u.email}`);
            await supabase.auth.admin.deleteUser(existing.id);
            // retry create
            const { data: retryData, error: retryError } = await supabase.auth.admin.createUser({
              email: u.email,
              password: u.password,
              email_confirm: true,
              user_metadata: { full_name: u.full_name, role: u.role },
            });

            if (retryError) {
              console.warn(`retry createUser error for ${u.email}:`, retryError.message || retryError);
            } else {
              console.log(`Created ${u.email} on retry`);
              userRecord = retryData?.user ?? userRecord;
            }
          }
        } catch (delErr) {
          // ignore
        }
      }

      // Attempt to find the user record
      const { data: listData, error: listError } = await supabase.auth.admin.listUsers?.({ email: u.email }) ?? { data: null, error: null };

      let userRecord = createData?.user ?? (listData?.users ? listData.users[0] : null);

      if (!userRecord) {
        // Fallback: try to look up by selecting from auth.users (service role allowed)
        try {
          const { data: authRows, error: authErr } = await supabase.rpc('sql', { q: `select id, email from auth.users where email = '${u.email}' limit 1` });
          if (!authErr && Array.isArray(authRows) && authRows.length > 0) {
            userRecord = authRows[0];
          }
        } catch (e) {
          // ignore
        }
      }

      // As a service role, we can upsert profiles directly to ensure role/metadata
      // Use the created user's id if available; otherwise, try to fetch by email from profiles
      let uid = userRecord?.id ?? null;

      if (!uid) {
        const { data: pData } = await supabase.from('profiles').select('id').eq('email', u.email).maybeSingle();
        uid = pData?.id ?? null;
      }

      if (!uid) {
        console.warn(`Could not determine user id for ${u.email}; creating profile without auth linkage.`);
        // Create a random uuid for profile (won't link to auth user) — prefer having the auth user created via supabase UI if needed
        const { data: upsertData, error: upsertErr } = await supabase.from('profiles').insert({
          email: u.email,
          full_name: u.full_name,
          role: u.role,
          is_suspended: false,
          avatar_url: null,
        }).select().single();

        if (upsertErr) {
          console.error('Failed to create profile for', u.email, upsertErr.message || upsertErr);
        } else {
          console.log('Created profile for', u.email);
        }
      } else {
        const { data: upsertData, error: upsertErr } = await supabase.from('profiles').upsert({
          id: uid,
          email: u.email,
          full_name: u.full_name,
          role: u.role,
          is_suspended: false,
          avatar_url: null,
        }, { onConflict: 'id' }).select().single();

        if (upsertErr) {
          console.error('Failed to upsert profile for', u.email, upsertErr.message || upsertErr);
        } else {
          console.log('Upserted profile for', u.email);
        }
      }

    } catch (err) {
      console.error('Unexpected error for', u.email, err);
    }
  }

  console.log('Done.');
})();
