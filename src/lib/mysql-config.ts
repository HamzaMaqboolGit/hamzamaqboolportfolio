import type { PoolOptions } from "mysql2/promise";

export function mysqlConfig(extra: Partial<PoolOptions> = {}): PoolOptions {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is required");
  const url = new URL(raw);
  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")),
    waitForConnections: true,
    connectionLimit: Number(url.searchParams.get("connection_limit") || process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    enableKeepAlive: true,
    connectTimeout: 15_000,
    ...(process.env.DB_SSL === "true" ? { ssl: { rejectUnauthorized: true } } : {}),
    ...(process.env.DB_SSL === "true" ? {} : { allowPublicKeyRetrieval: true }),
    ...extra,
  };
}
