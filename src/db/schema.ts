import {
  pgTable,
  boolean,
  foreignKey,
  serial,
  text,
  integer,
  pgEnum,
  timestamp,
} from 'drizzle-orm/pg-core'

export const languageLevel = pgEnum('language_level', [
  'family',
  'subfamily',
  'language',
  'dialect',
])

export const reconstructionType = pgEnum('reconstruction_type', [
  'allofam',
  'primary',
])

export const morphType = pgEnum('morph_type', ['compound', 'simplex'])

export const relationType = pgEnum('relation_type', [
  'accepted',
  'speculative',
  'tentative',
])

export const languages = pgTable(
  'languages',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    glottocode: text('glottocode').notNull().unique(),
    iso_639_3: text('iso_639_3').unique(),
    abbreviation: text('abbreviation').notNull(),
    level: languageLevel('level').notNull(),
    parentId: integer('parent_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: 'languages_parent_id_fk',
    }).onDelete('set null'),
  ],
)

export const etyma = pgTable('etyma', {
  id: serial('id').primaryKey(),
  protoLanguageId: integer('proto_language_id')
    .notNull()
    .references(() => languages.id, { onDelete: 'restrict' }),
  gloss: text('gloss').notNull(),
  partOfSpeech: text('partOfSpeech'),
  notes: text('notes'),
})

export const attestations = pgTable('attestation', {
  id: serial('id').primaryKey(),
  etymonId: integer('etymon_id')
    .notNull()
    .references(() => reconstructions.id, { onDelete: 'restrict' }),
  languageId: integer('language_id')
    .notNull()
    .references(() => languages.id, { onDelete: 'restrict' }),
  form: text('form').notNull(),
  sourceId: text('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  uncertain: boolean('uncertain').notNull().default(false),
  loan: boolean('loan').notNull().default(false),
  loanSource: text('loan_source'),
  notes: text('notes'),
})

export const attestationSegments = pgTable('attestation_segments', {
  id: serial('id').primaryKey(),
  attestationId: integer('attestation_id')
    .notNull()
    .references(() => attestations.id, { onDelete: 'restrict' }),
  index: integer('index').notNull(),
  segmentForm: text('segment_form'),
  etymonId: integer('etymon_id')
    .notNull()
    .references(() => etyma.id, { onDelete: 'restrict' }),
})

export const reconstructions = pgTable('reconstructions', {
  id: serial('id').primaryKey(),
  etymonId: integer('etymon_id')
    .notNull()
    .references(() => etyma.id, { onDelete: 'restrict' }),
  lemma: text('lemma'),
  lemmaNormalized: text('lemma_normalized'),
  type: reconstructionType('type').notNull(),
  sourceId: text('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  uncertain: boolean('uncertain').notNull().default(false),
  loan: boolean('loan').notNull().default(false),
  loanSource: text('loan_source'),
  notes: text('notes'),
})

export const reconstructionSegments = pgTable('reconstruction_segments', {
  id: serial('id').primaryKey(),
  reconstructionId: integer('reconstruction_id')
    .notNull()
    .references(() => reconstructions.id, { onDelete: 'restrict' }),
  index: integer('index').notNull(),
  segmentForm: text('segment_form'),
  etymonId: integer('etymon_id')
    .notNull()
    .references(() => etyma.id, { onDelete: 'restrict' }),
})

export const cognateLinks = pgTable('cognate_links', {
  id: serial('id').primaryKey(),
  sourceForm: text('source_form').notNull(),
  reflexForm: text('reflex_form').notNull(),
  morphType: morphType('morph_type').notNull(),
  relationType: relationType('relation_type').notNull(),
  position: integer(),
  notes: text(),
})

export const sources = pgTable('sources', {
  id: serial('id').primaryKey(),
  bibkey: text('bibkey').notNull(),
})
