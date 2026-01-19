import { Pool } from "pg"
import { getPgPoolConfig } from "./pg-config"

let pool: Pool | null = null

export function getPool() {
  if (!pool) {
    pool = new Pool(getPgPoolConfig())
  }
  return pool
}

export async function query(text: string, params?: any[]) {
  try {
    const pool = getPool()
    const start = Date.now()
    const res = await pool.query(text, params)
    const duration = Date.now() - start
    console.log("[v0] Executed query", { text, duration, rows: res.rowCount })
    return res
  } catch (error: any) {
    console.error("[v0] Database query error:", error)

    if (error.code === "ECONNREFUSED") {
      throw new Error(
        "Cannot connect to database. Please verify your DATABASE_URL is correct and the database is accessible.",
      )
    }

    throw error
  }
}
