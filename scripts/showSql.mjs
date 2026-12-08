import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const relativePath = process.argv[2]

if (!relativePath) {
  console.error("Uso: node scripts/showSql.mjs <archivo-sql>")
  process.exit(1)
}

const sqlPath = resolve(relativePath)
const sql = readFileSync(sqlPath, "utf8")

process.stdout.write(sql)

if (!sql.endsWith("\n")) {
  process.stdout.write("\n")
}
