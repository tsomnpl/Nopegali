import { spawnSync } from "node:child_process";

function clean(value) {
  return (value ?? "").trim().replace(/^['"]|['"]$/g, "");
}

function resolveDatabaseUrl() {
  return (
    [
      process.env.DATABASE_URL,
      process.env.POSTGRES_PRISMA_URL,
      process.env.PRISMA_DATABASE_URL,
      process.env.POSTGRES_URL,
      process.env.DATABASE_URL_UNPOOLED,
      process.env.POSTGRES_URL_NON_POOLING,
    ]
      .map(clean)
      .find(Boolean) ?? ""
  );
}

const databaseUrl = resolveDatabaseUrl();
if (databaseUrl) {
  process.env.DATABASE_URL = databaseUrl;
}

function run(command, args, extraEnv = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...extraEnv },
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log("Starting Nopégali production build");
run("node", ["scripts/prepare-prisma.mjs"]);
run("npx", ["prisma", "generate"]);
// Production builds cannot answer Prisma prompts. Adding the nullable unique
// Clerk id warns about duplicates; existing rows stay null, which PostgreSQL allows.
run("npx", ["prisma", "db", "push", "--accept-data-loss"]);
run("npx", ["tsx", "prisma/seed.ts"], { SEED_IF_EMPTY: "1" });
// Preview builds may share the live database: only production updates its content.
if (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production") {
  run("npx", ["tsx", "scripts/sync-published-menu.ts"]);
}
run("npx", ["next", "build"]);
