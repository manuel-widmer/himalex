import {
  boolean,
  foreignKey,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core'

export const todos = pgTable('todos', {
  id: serial().primaryKey(),
  title: text().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

export const languageLevel = pgEnum('language_level', [
  'family',
  'meso',
  'language',
  'dialect',
])

export const etymonType = pgEnum('etymon_type', ['allofam', 'primary'])

export const morphType = pgEnum('morph_type', ['compound', 'simplex'])

export const relationType = pgEnum('relation_type', [
  'accepted',
  'speculative',
  'tentative',
])

export const cognateSetStatus = pgEnum('relation_type', [
  'accepted',
  'speculative',
  'tentative',
])

// records languages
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

// records concepts, i.e. reconstructed semantics of an etymon (needs to be kept separate from etyma / reconstructed forms to avoid multiple listings of the same form in the context of compoumds, e.g. PST *mik > PWH *mik and PWH *miktsam)
export const concepts = pgTable('concepts', {
  id: serial('id').primaryKey(),
  protoLanguageId: integer('proto_language_id')
    .notNull()
    .references(() => languages.id, { onDelete: 'restrict' }),
  gloss: text('gloss').notNull(),
  partOfSpeech: text('part_of_speech'),
  notes: text('notes'),
})

// records attestations of an etymon in a language
export const attestations = pgTable('attestations', {
  id: serial('id').primaryKey(),
  conceptId: integer('concept_id')
    .notNull()
    .references(() => concepts.id, { onDelete: 'restrict' }),
  etymonId: integer('etymon_id')
    .notNull()
    .references(() => etyma.id, { onDelete: 'restrict' }),
  languageId: integer('language_id')
    .notNull()
    .references(() => languages.id, { onDelete: 'restrict' }),
  form: text('form').notNull(),
  gloss: text('gloss').notNull(),
  sourceId: integer('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  uncertain: boolean('uncertain').notNull().default(false),
  loan: boolean('loan').notNull().default(false),
  loanSource: text('loan_source'),
  notes: text('notes'),
})

// records segments of attested forms for compounds
export const attestationSegments = pgTable(
  'attestation_segments',
  {
    id: serial('id').primaryKey(),
    attestationId: integer('attestation_id')
      .notNull()
      .references(() => attestations.id, { onDelete: 'restrict' }),
    index: integer('index').notNull(),
    segmentForm: text('segment_form'),
    conceptId: integer('concept_id')
      .notNull()
      .references(() => concepts.id, { onDelete: 'restrict' }),
  },
  (t) => [
    unique('attestation_segments_attestation_id_index_unique').on(
      t.attestationId,
      t.index,
    ),
  ],
)

// records etyma, i.e. reconstructed forms (needs to be kept separate from conceptual semantics to avoid multiple listings of the same form in the context of compoumds, e.g. PST *mik > PWH *mik and PWH *miktsam)
export const etyma = pgTable('etyma', {
  id: serial('id').primaryKey(),
  conceptId: integer('concept_id')
    .notNull()
    .references(() => concepts.id, { onDelete: 'restrict' }),
  lemma: text('lemma').notNull(),
  lemmaNormalized: text('lemma_normalized').notNull(),
  type: etymonType('type').notNull(),
  sourceId: integer('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
  uncertain: boolean('uncertain').notNull().default(false),
  loan: boolean('loan').notNull().default(false),
  loanSource: text('loan_source'),
  notes: text('notes'),
})

// records segments of reconstructed forms for compounds
export const etymaSegments = pgTable(
  'etyma_segments',
  {
    id: serial('id').primaryKey(),
    etymonId: integer('etymon_id')
      .notNull()
      .references(() => etyma.id, { onDelete: 'restrict' }),
    index: integer('index').notNull(),
    segmentForm: text('segment_form'),
    conceptId: integer('concept_id')
      .notNull()
      .references(() => concepts.id, { onDelete: 'restrict' }),
  },
  (t) => [
    unique('etyma_segments_etymon_id_index_unique').on(t.etymonId, t.index),
  ],
)

// records links between concepts
export const conceptLinks = pgTable('concept_links', {
  id: serial('id').primaryKey(),
  ancestorConceptId: integer('ancestor_concept_id')
    .notNull()
    .references(() => concepts.id, { onDelete: 'restrict' }),
  descendantConceptId: integer('descendant_concept_id')
    .notNull()
    .references(() => concepts.id, { onDelete: 'restrict' }),
  morphType: morphType('morph_type').notNull(),
  relationType: relationType('relation_type').notNull().default('accepted'),
  position: integer(),
  notes: text(),
})

// records sources
export const sources = pgTable('sources', {
  id: serial('id').primaryKey(),
  bibkey: text('bibkey').notNull(),
})

// records sets of related concepts
export const cognateSets = pgTable('cognate_sets', {
  id: serial('id').primaryKey(),
  label: text('label'),
  notes: text('notes'),
  status: cognateSetStatus('status').notNull().default('accepted'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

// records members of cognate sets
export const cognateSetMembers = pgTable(
  'cognate_set_members',
  {
    id: serial('id').primaryKey(),
    cognateSetId: integer('cognate_set_id')
      .notNull()
      .references(() => cognateSets.id, { onDelete: 'cascade' }),

    conceptId: integer('concept_id')
      .notNull()
      .references(() => concepts.id, { onDelete: 'restrict' }),
  },
  (t) => [
    // no duplicate membership rows
    unique('cognate_set_members_cognate_set_concept_unique').on(
      t.cognateSetId,
      t.conceptId,
    ),
    // one concept belongs to exactly one cognate set
    unique('cognate_set_members_concept_unique').on(t.conceptId),
  ],
)
