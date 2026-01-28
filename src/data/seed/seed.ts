import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import {
  attestations,
  attestationSegments,
  conceptLinks,
  concepts,
  etyma,
  etymaSegments,
  languages,
  sources,
  cognateSets,
  cognateSetMembers,
} from 'src/db/schema'

const { Pool } = pg

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const SEED_FILE =
  process.env.SEED_JSON_PATH ?? path.join(__dirname, 'seed-data.json')

type SeedData = {
  sources: any[]
  languages: any[]
  concepts: any[]
  etyma: any[]
  attestations: any[]
  attestationSegments: any[]
  etymaSegments: any[]
  conceptLinks: any[]
  cognateSets: any[]
  cognateSetMembers: any[]
}

async function resetSerial(
  db: ReturnType<typeof drizzle>,
  tableName: string,
  idColumn = 'id',
) {
  await db.execute(
    sql.raw(`
      SELECT setval(
        pg_get_serial_sequence('${tableName}', '${idColumn}'),
        COALESCE((SELECT MAX(${idColumn}) FROM ${tableName}), 1),
        true
      );
    `),
  )
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const db = drizzle(pool)

  const raw = fs.readFileSync(SEED_FILE, 'utf8')
  const data = JSON.parse(raw) as SeedData

  await db.delete(cognateSetMembers)
  await db.delete(cognateSets)
  await db.delete(conceptLinks)
  await db.delete(attestationSegments)
  await db.delete(etymaSegments)
  await db.delete(attestations)
  await db.delete(etyma)
  await db.delete(concepts)
  await db.delete(languages)
  await db.delete(sources)

  if (data.sources.length) {
    await db.insert(sources).values(data.sources)
  }

  if (data.languages.length) {
    await db.insert(languages).values(data.languages)
  }

  if (data.concepts.length) {
    await db.insert(concepts).values(data.concepts)
  }

  if (data.etyma.length) {
    await db.insert(etyma).values(data.etyma)
  }

  if (data.cognateSets.length) {
    await db.insert(cognateSets).values(data.cognateSets)
  }

  if (data.cognateSetMembers.length) {
    await db.insert(cognateSetMembers).values(data.cognateSetMembers)
  }

  if (data.attestations.length) {
    await db.insert(attestations).values(data.attestations)
  }

  if (data.attestationSegments.length) {
    await db.insert(attestationSegments).values(data.attestationSegments)
  }

  if (data.etymaSegments.length) {
    await db.insert(etymaSegments).values(data.etymaSegments)
  }

  if (data.conceptLinks.length) {
    await db.insert(conceptLinks).values(data.conceptLinks)
  }

  await resetSerial(db, 'sources')
  await resetSerial(db, 'languages')
  await resetSerial(db, 'concepts')
  await resetSerial(db, 'etyma')
  await resetSerial(db, 'cognate_sets')
  await resetSerial(db, 'cognate_set_members')
  await resetSerial(db, 'attestations')
  await resetSerial(db, 'attestation_segments')
  await resetSerial(db, 'etyma_segments')
  await resetSerial(db, 'concept_links')

  await pool.end()
  console.log('✅ Database seeded successfully')
}

main().catch((err) => {
  console.error('❌ Seeding failed:', err)
  process.exit(1)
})
