import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { mysqlConfig } from "../src/lib/mysql-config";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const connection = await mysql.createConnection(mysqlConfig({ multipleStatements: true }));
  try {
    await connection.query("CREATE TABLE IF NOT EXISTS `_Migration` (`id` VARCHAR(191) NOT NULL, `appliedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    const directory = path.join(process.cwd(), "sql/migrations");
    const files = (await readdir(directory)).filter((file) => file.endsWith(".sql")).sort();
    let applied = 0;
    for (const file of files) {
      const id = file.replace(/\.sql$/, "");
      const [rows] = await connection.query<any[]>("SELECT id FROM `_Migration` WHERE id = ?", [id]);
      if (rows.length) continue;
      await connection.query(await readFile(path.join(directory, file), "utf8"));
      await connection.query("INSERT INTO `_Migration` (id) VALUES (?)", [id]);
      console.log(`Applied ${id}`);
      applied += 1;
    }
    if (!applied) console.log("No pending SQL migrations");
  } finally { await connection.end(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
