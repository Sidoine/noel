import path from "node:path";
import { Pool } from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";

const DUPLICATE_DATABASE_ERROR = "42P04";

function quoteIdentifier(name: string) {
  return `"${name.replaceAll('"', '""')}"`;
}

/**
 * Creates the database named in DATABASE_URL when it does not exist yet.
 * Connects to the `postgres` maintenance database with the same credentials.
 */
async function ensureDatabaseExists(databaseUrl: string) {
  const url = new URL(databaseUrl);
  const databaseName = decodeURIComponent(url.pathname.slice(1));

  if (!databaseName) {
    throw new Error("DATABASE_URL must include a database name");
  }

  url.pathname = "/postgres";

  const admin = new Pool({ connectionString: url.toString(), max: 1 });

  try {
    const { rowCount } = await admin.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [databaseName],
    );

    if (!rowCount) {
      await admin.query(`CREATE DATABASE ${quoteIdentifier(databaseName)}`);
    }
  } catch (error) {
    if ((error as { code?: string }).code !== DUPLICATE_DATABASE_ERROR) {
      throw error;
    }
  } finally {
    await admin.end();
  }
}

/**
 * Creates the database if needed, then applies pending migrations from ./drizzle.
 */
export async function prepareDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  // Production databases are provisioned by the host (for example Dokku).
  // The runtime database user should only need schema privileges to migrate.
  if (process.env.NODE_ENV !== "production") {
    await ensureDatabaseExists(databaseUrl);
  }

  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
}
