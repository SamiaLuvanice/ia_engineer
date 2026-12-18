import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const migrationsDir = join(root, "supabase", "migrations");

function loadEnvLocal() {
  try {
    const raw = readFileSync(join(root, ".env.local"), "utf8");
    const env = {};
    for (const line of raw.split(/\r?\n/)) {
      if (!line || line.trim().startsWith("#")) continue;
      const i = line.indexOf("=");
      if (i <= 0) continue;
      env[line.slice(0, i)] = line.slice(i + 1).replace(/^["']|["']$/g, "");
    }
    return env;
  } catch {
    return {};
  }
}

async function applyViaPg(databaseUrl) {
  const client = new Client({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
  });
  await client.connect();
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sql = readFileSync(join(migrationsDir, file), "utf8");
    process.stdout.write(`Applying ${file}... `);
    await client.query(sql);
    console.log("ok");
  }
  await client.end();
}

async function applyViaManagementApi(projectRef, accessToken) {
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const query = readFileSync(join(migrationsDir, file), "utf8");
    process.stdout.write(`Applying ${file} via Management API... `);
    const res = await fetch(
      `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      }
    );
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`${file} failed (${res.status}): ${body}`);
    }
    console.log("ok");
  }
}

async function main() {
  const fileEnv = loadEnvLocal();
  const databaseUrl =
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    fileEnv.DATABASE_URL ||
    fileEnv.SUPABASE_DB_URL;
  const accessToken =
    process.env.SUPABASE_ACCESS_TOKEN || fileEnv.SUPABASE_ACCESS_TOKEN;
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || fileEnv.NEXT_PUBLIC_SUPABASE_URL;
  const projectRef = supabaseUrl
    ? new URL(supabaseUrl).host.split(".")[0]
    : null;

  if (databaseUrl) {
    await applyViaPg(databaseUrl);
    return;
  }
  if (accessToken && projectRef) {
    await applyViaManagementApi(projectRef, accessToken);
    return;
  }

  console.error(
    "Missing credentials. Set one of:\n" +
      "  DATABASE_URL / SUPABASE_DB_URL  (postgres connection string)\n" +
      "  SUPABASE_ACCESS_TOKEN           (https://supabase.com/dashboard/account/tokens)"
  );
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
