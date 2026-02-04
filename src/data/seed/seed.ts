import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'

import { config } from 'dotenv'

import {
  sources,
  languages,
  concepts,
  meanings,
  forms,
  lexicalItems,
  formMeaningPairings,
  lexicalItemsSegments,
  cognateSets,
  cognateSetMembers,
} from 'src/db/schema'

const { Pool } = pg

config({ path: ['.env.local', '.env'] })
console.log('Seeding DATABASE_URL:', process.env.DATABASE_URL)

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const SEED_FILE =
  process.env.SEED_JSON_PATH ?? path.join(__dirname, 'seed-data.json')

type SeedData = {
  sources: any[]
  languages: any[]
  concepts: any[]
  meanings: any[]
  forms: any[]
  lexicalItems: any[]
  formMeaningPairings: any[]
  lexicalItemsSegments: any[]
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

  // DELETE in FK-safe order (children -> parents)
  await db.delete(cognateSetMembers)
  await db.delete(lexicalItemsSegments)
  await db.delete(formMeaningPairings)
  await db.delete(cognateSets)
  await db.delete(lexicalItems)
  await db.delete(meanings)
  await db.delete(forms)
  await db.delete(concepts)
  await db.delete(languages)
  await db.delete(sources)

  // INSERT in dependency order (parents -> children)
  if (data.sources?.length) await db.insert(sources).values(data.sources)
  if (data.languages?.length) await db.insert(languages).values(data.languages)
  if (data.concepts?.length) await db.insert(concepts).values(data.concepts)
  if (data.meanings?.length) await db.insert(meanings).values(data.meanings)
  if (data.forms?.length) await db.insert(forms).values(data.forms)

  if (data.lexicalItems?.length)
    await db.insert(lexicalItems).values(data.lexicalItems)

  if (data.formMeaningPairings?.length)
    await db.insert(formMeaningPairings).values(data.formMeaningPairings)

  if (data.lexicalItemsSegments?.length)
    await db.insert(lexicalItemsSegments).values(data.lexicalItemsSegments)

  if (data.cognateSets?.length)
    await db.insert(cognateSets).values(data.cognateSets)

  if (data.cognateSetMembers?.length)
    await db.insert(cognateSetMembers).values(data.cognateSetMembers)

  // Reset sequences
  await resetSerial(db, 'sources')
  await resetSerial(db, 'languages')
  await resetSerial(db, 'concepts')
  await resetSerial(db, 'meanings')
  await resetSerial(db, 'forms')
  await resetSerial(db, 'lexical_items')
  await resetSerial(db, 'form_meaning_pairings')
  await resetSerial(db, 'lexical_items_segments')
  await resetSerial(db, 'cognate_sets')
  await resetSerial(db, 'cognate_set_members')

  await pool.end()
  console.log('✅ Database seeded successfully')
}

main().catch((err) => {
  console.error('❌ Seeding failed:', err)
  process.exit(1)
})
