import pg from "pg"

import { config } from "./config.ts"

pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => parseFloat(v))
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => parseInt(v, 10))
// DATE (1082) stays a plain "YYYY-MM-DD" string instead of a timezone-shifted JS Date.
pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v)

export const pool = new pg.Pool({ connectionString: config.DATABASE_URL })

export type Queryable = Pick<pg.Pool | pg.PoolClient, "query">

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
  db: Queryable = pool
) {
  return (await db.query<T>(text, params)).rows
}

export async function queryOne<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
  db: Queryable = pool
) {
  return (await query<T>(text, params, db))[0] ?? null
}

export async function tx<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const result = await fn(client)
    await client.query("COMMIT")
    return result
  } catch (err) {
    await client.query("ROLLBACK")
    throw err
  } finally {
    client.release()
  }
}
