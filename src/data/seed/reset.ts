import { execFileSync } from 'node:child_process'
import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

import { config } from 'dotenv'
import { readMigrationFiles } from 'drizzle-orm/migrator'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import pg from 'pg'

config({ path: ['.env.local', '.env'] })

const localHosts = new Set(['localhost', '127.0.0.1', '::1'])
const migrationsFolder = fileURLToPath(
  new URL('../../../drizzle', import.meta.url),
)
const seedScript = fileURLToPath(new URL('./seed.ts', import.meta.url))

async function main() {
  const args = process.argv.slice(2)
  const allowRemote = args.length === 1 && args[0] === '--allow-remote'
  if (args.length && !allowRemote) {
    throw new Error('Usage: pnpm db:reset [--allow-remote]')
  }

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL is required.')
  const url = new URL(connectionString)
  if (
    !['postgresql:', 'postgres:'].includes(url.protocol) ||
    !url.hostname ||
    url.pathname.length < 2
  ) {
    throw new Error('DATABASE_URL must specify a PostgreSQL host and database.')
  }
  if (!readMigrationFiles({ migrationsFolder }).length) {
    throw new Error('No migrations found. Reset cancelled.')
  }

  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 5000,
  })
  const isRemote = !localHosts.has(client.host)
  if (isRemote && (!allowRemote || !stdin.isTTY || !stdout.isTTY)) {
    throw new Error(
      'Remote resets require an interactive terminal and pnpm db:reset --allow-remote.',
    )
  }

  try {
    await client.connect()
    const target = await client.query<{ name: string }>(
      'SELECT current_database() AS name',
    )
    const databaseName = target.rows[0].name
    console.log(
      `Reset target: ${databaseName} on ${client.host}:${client.port}`,
    )
    console.log('This deletes all objects in the public and drizzle schemas.')

    if (isRemote) {
      const prompt = createInterface({ input: stdin, output: stdout })
      try {
        const confirmation = await prompt.question(
          `Type the database name (${databaseName}) to continue: `,
        )
        if (confirmation !== databaseName) throw new Error('Reset cancelled.')
      } finally {
        prompt.close()
      }
    }

    const lock = await client.query<{ acquired: boolean }>(
      'SELECT pg_try_advisory_lock(147123914, 1) AS acquired',
    )
    if (!lock.rows[0].acquired) {
      throw new Error('Another reset is already running on this database.')
    }

    await client.query(`
      BEGIN;
      DROP SCHEMA IF EXISTS drizzle CASCADE;
      DROP SCHEMA IF EXISTS public CASCADE;
      CREATE SCHEMA public;
      COMMIT;
    `)
    await migrate(drizzle(client), { migrationsFolder })
    console.log('Migrations applied.')

    execFileSync(process.execPath, ['--import', 'tsx', seedScript], {
      stdio: 'inherit',
    })
  } finally {
    await client.end()
  }
}

main().catch((error: Error) => {
  const cause = error.cause
  const failure = cause instanceof Error ? cause : error
  const message =
    failure instanceof AggregateError
      ? failure.errors.map((attempt) => String(attempt)).join('; ')
      : failure.message
  console.error('Database reset failed:', message || failure.name)
  process.exitCode = 1
})
