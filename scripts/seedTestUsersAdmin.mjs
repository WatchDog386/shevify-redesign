import { createClient } from "@supabase/supabase-js";

const url = process.argv[2];
const serviceRoleKey = process.argv[3];
const anonKey = process.argv[4];

if (!url || !serviceRoleKey) {
  console.error("Usage: node scripts/seedTestUsersAdmin.mjs <supabase_url> <service_role_key> [anon_key]");
  process.exit(1);
}

const adminClient = createClient(url, serviceRoleKey);
const anonClient = anonKey ? createClient(url, anonKey) : null;
const password = "shevify123";

const users = [
  { email: "reviewer@gmail.com", role: "reviewer", full_name: "Reviewer Test" },
  { email: "editor@gmail.com", role: "editor", full_name: "Editor Test" },
  { email: "client@gmail.com", role: "client", full_name: "Client Test" },
];

const findUserByEmail = async (email) => {
  const pageSize = 200;
  let page = 1;

  while (page <= 10) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: pageSize });

    if (error) {
      throw new Error(`Failed to list users: ${error.message}`);
    }

    const found = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());

    if (found) {
      return found;
    }

    if (data.users.length < pageSize) {
      break;
    }

    page += 1;
  }

  return null;
};

const results = [];

for (const user of users) {
  let authUser = null;
  let createStatus = "created";

  const createResult = await adminClient.auth.admin.createUser({
    email: user.email,
    password,
    email_confirm: true,
    user_metadata: {
      role: user.role,
      full_name: user.full_name,
    },
  });

  if (createResult.error) {
    if (createResult.error.message.toLowerCase().includes("already")) {
      createStatus = "already-exists";
      authUser = await findUserByEmail(user.email);

      if (!authUser) {
        results.push({
          email: user.email,
          role: user.role,
          create: createStatus,
          update: "error: user not found after already-exists",
          profile: "skipped",
          signin: "skipped",
        });
        continue;
      }
    } else {
      results.push({
        email: user.email,
        role: user.role,
        create: `error: ${createResult.error.message}`,
        update: "skipped",
        profile: "skipped",
        signin: "skipped",
      });
      continue;
    }
  } else {
    authUser = createResult.data.user;
  }

  const updateResult = await adminClient.auth.admin.updateUserById(authUser.id, {
    password,
    email_confirm: true,
    user_metadata: {
      role: user.role,
      full_name: user.full_name,
    },
  });

  const updateStatus = updateResult.error ? `error: ${updateResult.error.message}` : "ok";

  const profilePayload = {
    id: authUser.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
  };

  const profileResult = await adminClient.from("profiles").upsert(profilePayload, { onConflict: "id" });
  const profileStatus = profileResult.error ? `error: ${profileResult.error.message}` : "ok";

  let signinStatus = "skipped";

  if (anonClient) {
    const signInResult = await anonClient.auth.signInWithPassword({
      email: user.email,
      password,
    });

    signinStatus = signInResult.error ? `error: ${signInResult.error.message}` : "ok";

    if (!signInResult.error) {
      await anonClient.auth.signOut();
    }
  }

  results.push({
    email: user.email,
    role: user.role,
    create: createStatus,
    update: updateStatus,
    profile: profileStatus,
    signin: signinStatus,
  });
}

console.log(JSON.stringify(results, null, 2));
