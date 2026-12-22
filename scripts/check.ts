import mysql from "mysql2/promise";
import { loadEnvConfig } from "@next/env";
import { mysqlConfig } from "../src/lib/mysql-config";

loadEnvConfig(process.cwd());

async function main() {
  const connection = await mysql.createConnection(mysqlConfig());
  try {
    const [rows] = await connection.query<any[]>("SELECT 1 AS ok, DATABASE() AS databaseName");
    const [migrations] = await connection.query<any[]>("SELECT id FROM `_Migration` ORDER BY id");
    console.log(JSON.stringify({ ok: rows[0]?.ok === 1, database: rows[0]?.databaseName, migrations: migrations.map((row) => row.id) }));
  } finally { await connection.end(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
