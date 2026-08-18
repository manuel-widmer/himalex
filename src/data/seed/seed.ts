import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { config } from 'dotenv'
import pg from 'pg'

import {
  cognateSetMembers,
  cognateSets,
  concepts,
  formMeaningPairings,
  forms,
  languages,
  lexicalItems,
  lexicalItemsSegments,
  meanings,
  sources,
} from 'src/db/schema'

const { Pool } = pg

config({ path: ['.env.local', '.env'] })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const seedFile =
  process.env.SEED_JSON_PATH ??
  path.join(
    __dirname,
    'seed-data-extended-updated-tentative-etymological-remarks_v23.json',
  )

type SeedData = {
  sources: Array<typeof sources.$inferInsert>
  languages: Array<typeof languages.$inferInsert>
  concepts: Array<typeof concepts.$inferInsert>
  meanings: Array<typeof meanings.$inferInsert>
  forms: Array<typeof forms.$inferInsert>
  lexicalItems: Array<typeof lexicalItems.$inferInsert>
  formMeaningPairings: Array<typeof formMeaningPairings.$inferInsert>
  lexicalItemsSegments: Array<typeof lexicalItemsSegments.$inferInsert>
  cognateSets: Array<typeof cognateSets.$inferInsert>
  cognateSetMembers: Array<typeof cognateSetMembers.$inferInsert>
}

const requiredCollections = [
  'sources',
  'languages',
  'concepts',
  'meanings',
  'forms',
  'lexicalItems',
  'formMeaningPairings',
  'lexicalItemsSegments',
  'cognateSets',
  'cognateSetMembers',
] as const satisfies ReadonlyArray<keyof SeedData>

function readSeedData(filePath: string): SeedData {
  const parsed: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'))

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Seed file must contain a JSON object')
  }

  const record = parsed as Record<string, unknown>

  for (const collection of requiredCollections) {
    if (!Array.isArray(record[collection])) {
      throw new Error(
        `Seed collection "${collection}" is missing or is not an array`,
      )
    }
  }

  return record as SeedData
}

function assertNoDuplicateIds(data: SeedData) {
  for (const collection of requiredCollections) {
    const seen = new Set<number>()

    for (const row of data[collection] as Array<{ id?: number }>) {
      if (row.id === undefined) continue
      if (seen.has(row.id)) {
        throw new Error(`Duplicate id ${row.id} in "${collection}"`)
      }
      seen.add(row.id)
    }
  }
}

function assertUniqueCognateMemberships(data: SeedData) {
  const seen = new Set<string>()

  for (const member of data.cognateSetMembers) {
    const key = `${member.lexicalItemsId}:${member.cognateSetsId}`
    if (seen.has(key)) {
      throw new Error(
        `Duplicate cognate-set membership for lexical item ${member.lexicalItemsId} and cognate set ${member.cognateSetsId}`,
      )
    }
    seen.add(key)
  }
}

async function resetSerial(
  db: Pick<ReturnType<typeof drizzle>, 'execute'>,
  tableName: string,
  idColumn = 'id',
) {
  await db.execute(
    sql.raw(`
      SELECT setval(
        pg_get_serial_sequence('${tableName}', '${idColumn}'),
        COALESCE((SELECT MAX(${idColumn}) FROM ${tableName}), 1),
        EXISTS (SELECT 1 FROM ${tableName})
      );
    `),
  )
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not defined')
  }

  const data = readSeedData(seedFile)
  assertNoDuplicateIds(data)
  assertUniqueCognateMemberships(data)

  const pool = new Pool({ connectionString: process.env.DATABASE_URL })

  try {
    const db = drizzle(pool)

    await db.transaction(async (tx) => {
      await tx.delete(cognateSetMembers)
      await tx.delete(lexicalItemsSegments)
      await tx.delete(formMeaningPairings)
      await tx.delete(cognateSets)
      await tx.delete(lexicalItems)
      await tx.delete(meanings)
      await tx.delete(forms)
      await tx.delete(concepts)
      await tx.delete(languages)
      await tx.delete(sources)

      if (data.sources.length) await tx.insert(sources).values(data.sources)
      if (data.languages.length)
        await tx.insert(languages).values(data.languages)
      if (data.concepts.length) await tx.insert(concepts).values(data.concepts)
      if (data.meanings.length) await tx.insert(meanings).values(data.meanings)
      if (data.forms.length) await tx.insert(forms).values(data.forms)
      if (data.lexicalItems.length)
        await tx.insert(lexicalItems).values(data.lexicalItems)
      if (data.formMeaningPairings.length) {
        await tx.insert(formMeaningPairings).values(data.formMeaningPairings)
      }
      if (data.lexicalItemsSegments.length) {
        await tx.insert(lexicalItemsSegments).values(data.lexicalItemsSegments)
      }
      if (data.cognateSets.length)
        await tx.insert(cognateSets).values(data.cognateSets)
      if (data.cognateSetMembers.length) {
        await tx.insert(cognateSetMembers).values(data.cognateSetMembers)
      }

      for (const tableName of [
        'sources',
        'languages',
        'concepts',
        'meanings',
        'forms',
        'lexical_items',
        'form_meaning_pairings',
        'lexical_items_segments',
        'cognate_sets',
        'cognate_set_members',
      ]) {
        await resetSerial(tx, tableName)
      }
    })

    console.log(`✅ Database seeded successfully from ${seedFile}`)
  } finally {
    await pool.end()
  }
}

main().catch((error: unknown) => {
  console.error('❌ Seeding failed:', error)
  process.exit(1)
})
