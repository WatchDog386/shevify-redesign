import { createClient } from "@supabase/supabase-js";

const url = process.argv[2];
const anonKey = process.argv[3];

if (!url || !anonKey) {
  console.error("Usage: node scripts/seedTestUsers.mjs <supabase_url> <supabase_anon_key>");
  process.exit(1);
}

const supabase = createClient(url, anonKey);
const password = "shevify123";

const users = [
  { email: "reviewer@gmail.com", role: "reviewer", full_name: "Reviewer Test" },
  { email: "editor@gmail.com", role: "editor", full_name: "Editor Test" },
  { email: "client@gmail.com", role: "client", full_name: "Client Test" },
];

const results = [];

for (const user of users) {
  const signupResult = await supabase.auth.signUp({
    email: user.email,
    password,
    options: {
      data: {
        role: user.role,
        full_name: user.full_name,
      },
    },
  });

  let signupStatus = "created";

  if (signupResult.error) {
    const message = signupResult.error.message ?? "unknown error";

    if (message.toLowerCase().includes("already registered")) {
      signupStatus = "already-exists";
    } else {
      results.push({
        email: user.email,
        role: user.role,
        signup: `error: ${message}`,
        signin: "skipped",
        profile: "skipped",
      });
      continue;
    }
  }

  const signinResult = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });

  if (signinResult.error || !signinResult.data.user) {
    const signinError = signinResult.error?.message ?? "unable to sign in";
    results.push({
      email: user.email,
      role: user.role,
      signup: signupStatus,
      signin: `error: ${signinError}`,
      profile: "skipped",
    });
    continue;
  }

  const profilePayload = {
    id: signinResult.data.user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
  };

  const profileResult = await supabase
    .from("profiles")
    .upsert(profilePayload, { onConflict: "id" });

  results.push({
    email: user.email,
    role: user.role,
    signup: signupStatus,
    signin: "ok",
    profile: profileResult.error ? `error: ${profileResult.error.message}` : "ok",
  });

  await supabase.auth.signOut();
}

console.log(JSON.stringify(results, null, 2));
