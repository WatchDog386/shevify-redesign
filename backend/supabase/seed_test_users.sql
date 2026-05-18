-- Seed test users: admin@gmail.com, editor@gmail.com, user@gmail.com
-- Password for all: 123456
-- Run this in the Supabase SQL editor (it uses pgcrypto->crypt for bcrypt)

create extension if not exists "pgcrypto";

-- Helper: create user in auth.users if not exists and upsert profile
DO $$
DECLARE
  u RECORD;
  hashed text;
  uid uuid;
BEGIN
  FOR u IN SELECT * FROM (VALUES
    ('admin@gmail.com','Admin User','reviewer'),
    ('editor@gmail.com','Editor User','editor'),
    ('user@gmail.com','Test User','client')
  ) AS t(email, full_name, role)
  LOOP
    -- create hashed password
    hashed := crypt('123456', gen_salt('bf'));

    -- insert auth user if missing
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = u.email) THEN
      INSERT INTO auth.users (id, aud, role, email, encrypted_password, raw_user_meta_data, email_confirmed_at, created_at)
      VALUES (gen_random_uuid(), 'authenticated', 'authenticated', u.email, hashed, json_build_object('full_name', u.full_name, 'role', u.role), now(), now());
    END IF;

    -- retrieve user id
    SELECT id INTO uid FROM auth.users WHERE email = u.email LIMIT 1;

    IF uid IS NOT NULL THEN
      -- upsert profile linked to auth user
      INSERT INTO public.profiles (id, email, full_name, avatar_url, role, is_suspended, created_at, updated_at)
      VALUES (uid, u.email, u.full_name, NULL, u.role, false, now(), now())
      ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            full_name = EXCLUDED.full_name,
            role = EXCLUDED.role,
            is_suspended = EXCLUDED.is_suspended,
            updated_at = now();
    ELSE
      RAISE NOTICE 'Failed to determine auth user id for %', u.email;
    END IF;
  END LOOP;
END$$;

-- Quick verification: list inserted profiles
SELECT id, email, full_name, role, is_suspended, created_at FROM public.profiles WHERE email IN ('admin@gmail.com','editor@gmail.com','user@gmail.com');

-- Notes:
-- 1) Inserting directly into auth.users bypasses GoTrue internal flows; passwords are created using bcrypt via crypt().
-- 2) After running this, you should be able to sign in using the email/password pairs above in the app.
-- 3) If Supabase adds additional internal constraints, or you encounter sign-in problems, prefer using the Admin API (recommended) to create users.
