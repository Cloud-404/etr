import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Manually parse .env.local
const envContent = fs.readFileSync(".env.local", "utf8");
const env: Record<string, string> = {};
envContent.split("\n").forEach(line => {
  const [key, ...value] = line.split("=");
  if (key && value) {
    env[key.trim()] = value.join("=").trim();
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing SUPABASE_URL or SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const adminClient = createClient(supabaseUrl, serviceRoleKey);

async function listAllAccounts() {
  console.log("--- Fetching all accounts from Supabase ---\n");

  const { data: { users }, error } = await adminClient.auth.admin.listUsers();

  if (error) {
    console.error("Error listing users:", error.message);
    return;
  }

  if (!users || users.length === 0) {
    console.log("No accounts found in the database.");
    return;
  }

  console.log(`Found ${users.length} accounts:\n`);
  console.log("--------------------------------------------------------------------------------");
  console.log("| Username   | Email                  | Role       | Password (Convention) |");
  console.log("--------------------------------------------------------------------------------");

  users.forEach((user) => {
    const metadata = user.user_metadata || {};
    const username = metadata.username || "n/a";
    const role = metadata.role || "STUDENT";
    const email = user.email || "n/a";
    
    console.log(`| ${username.toString().padEnd(10)} | ${email.toString().padEnd(22)} | ${role.toString().padEnd(10)} | password123         |`);
  });

  console.log("--------------------------------------------------------------------------------");
  console.log("\nNote: 'password123' is the default for seeded accounts.");
}

listAllAccounts();
