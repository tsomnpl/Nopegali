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

function clean(value) {
  return (value ?? "").trim().replace(/^['"]|['"]$/g, "");
}

function isPostgresUrl(value) {
  const url = clean(value);
  return (
    url.startsWith("postgres://") ||
    url.startsWith("postgresql://") ||
    url.startsWith("prisma://") ||
    url.startsWith("prisma+postgres://")
  );
}

loadEnvFile(".env");
loadEnvFile(".env.local");

const resolvedUrl =
  [
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.PRISMA_DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.POSTGRES_URL_NON_POOLING,
  ]
    .map(clean)
    .find(Boolean) ?? "";

if (resolvedUrl && !process.env.DATABASE_URL) {
  process.env.DATABASE_URL = resolvedUrl;
}

const onVercel = Boolean(process.env.VERCEL);
const isPostgres = onVercel || isPostgresUrl(resolvedUrl);

if (onVercel && !isPostgresUrl(resolvedUrl) && !isPostgresUrl(process.env.DATABASE_URL)) {
  throw new Error(
    "Sur Vercel, il faut une URL PostgreSQL dans DATABASE_URL, POSTGRES_PRISMA_URL ou POSTGRES_URL.",
  );
}

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
let schema = fs.readFileSync(schemaPath, "utf8");
const provider = isPostgres ? "postgresql" : "sqlite";

schema = schema.replace(
  /datasource db \{[\s\S]*?\n\}/,
  (block) => {
    let next = block.replace(/provider\s*=\s*"(sqlite|postgresql)"/, `provider = "${provider}"`);
    next = next.replace(/\n\s*directUrl\s*=\s*env\("[^"]+"\)/, "");
    if (isPostgres) {
      const directEnv = process.env.DIRECT_URL
        ? "DIRECT_URL"
        : process.env.DATABASE_URL_UNPOOLED
          ? "DATABASE_URL_UNPOOLED"
          : process.env.POSTGRES_URL_NON_POOLING
            ? "POSTGRES_URL_NON_POOLING"
            : null;
      if (directEnv) {
        next = next.replace(
          /url\s*=\s*env\("DATABASE_URL"\)/,
          `url      = env("DATABASE_URL")\n  directUrl = env("${directEnv}")`,
        );
      }
    }
    return next;
  },
);

fs.writeFileSync(schemaPath, schema);
console.log(`Prisma provider: ${provider}`);
console.log(`DATABASE_URL detected: ${resolvedUrl ? "yes" : "no"}`);
