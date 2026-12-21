import fs from "node:fs";
import path from "node:path";

function loadEnvFile(fileName) {
  const filePath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const databaseUrl = process.env.DATABASE_URL ?? "";
const isPostgres =
  databaseUrl.startsWith("postgres://") ||
  databaseUrl.startsWith("postgresql://") ||
  databaseUrl.startsWith("prisma://") ||
  databaseUrl.startsWith("prisma+postgres://");

if (process.env.VERCEL && !isPostgres) {
  throw new Error(
    "Sur Vercel, DATABASE_URL doit être une URL PostgreSQL. SQLite ne fonctionne pas en production serverless.",
  );
}

let schema = fs.readFileSync(schemaPath, "utf8");
const provider = isPostgres ? "postgresql" : "sqlite";
schema = schema.replace(/provider\s*=\s*"(sqlite|postgresql)"/, `provider = "${provider}"`);
schema = schema.replace(/\n\s*directUrl\s*=\s*env\("[^"]+"\)/, "");

if (isPostgres) {
  const directEnv = process.env.DIRECT_URL
    ? "DIRECT_URL"
    : process.env.DATABASE_URL_UNPOOLED
      ? "DATABASE_URL_UNPOOLED"
      : process.env.POSTGRES_URL_NON_POOLING
        ? "POSTGRES_URL_NON_POOLING"
        : null;
  if (directEnv) {
    schema = schema.replace(
      /url\s*=\s*env\("DATABASE_URL"\)/,
      `url      = env("DATABASE_URL")\n  directUrl = env("${directEnv}")`,
    );
  }
}

fs.writeFileSync(schemaPath, schema);
console.log(`Prisma provider: ${provider}`);
