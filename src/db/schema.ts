import {
  doublePrecision,
  foreignKey,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core'

export const languageLevel = pgEnum('language_level', [
  'family',
  'meso',
  'language',
  'dialect',
])
export type LanguageLevel = (typeof languageLevel.enumValues)[number]

export const reconstructionStatus = pgEnum('reconstruction_status', [
  'confident',
  'speculative',
  'tentative',
])
export type ReconstructionStatus =
  (typeof reconstructionStatus.enumValues)[number]

export const partOfSpeech = pgEnum('part_of_speech', [
  'adjective',
  'noun',
  'verb',
])
export type PartOfSpeech = (typeof partOfSpeech.enumValues)[number]

export const membershipStatus = pgEnum('membership_status', [
  'confident',
  'speculative',
  'tentative',
])
export type MembershipStatus = (typeof membershipStatus.enumValues)[number]

export const etymologicalStatus = pgEnum('etymological_status', [
  'genuine',
  'borrowed',
  'possibly borrowed',
])
export type EtymologicalStatus = (typeof etymologicalStatus.enumValues)[number]

export const languageStatus = pgEnum('language_status', [
  'reconstructed',
  'attested',
])
export type LanguageStatus = (typeof languageStatus.enumValues)[number]

// records languages
export const languages = pgTable(
  'languages',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    glottocode: text('glottocode'),
    iso6393: text('iso_639_3'),
    abbreviation: text('abbreviation').notNull(),
    level: languageLevel('level').notNull(),
    languageStatus: languageStatus('language_status').notNull(),
    clade: text('clade'),
    subclade: text('subclade'),
    parentId: integer('parent_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: 'languages_parent_id_fk',
    }).onDelete('set null'),
  ],
)

// records meanings independent of form
export const meanings = pgTable('meanings', {
  id: serial('id').primaryKey(),
  gloss: text('gloss').notNull(),
  conceptsId: integer('concepts_id')
    .notNull()
    .references(() => concepts.id, { onDelete: 'restrict' }),
})

// groups meanings into concepts
export const concepts = pgTable('concepts', {
  id: serial('id').primaryKey(),
  concept: text('concept').notNull(),
  notes: text('notes'),
})

// records forms independent of meaning
export const forms = pgTable('forms', {
  id: serial('id').primaryKey(),
  form: text('form').notNull(),
})

// brings together form and meaning
export const formMeaningPairings = pgTable('form_meaning_pairings', {
  id: serial('id').primaryKey(),
  formsId: integer('forms_id')
    .notNull()
    .references(() => forms.id, { onDelete: 'restrict' }),
  meaningsId: integer('meanings_id')
    .notNull()
    .references(() => meanings.id, { onDelete: 'restrict' }),
  lexicalItemsId: integer('lexical_items_id')
    .notNull()
    .references(() => lexicalItems.id, { onDelete: 'restrict' }),
})

// assembles form-meaning pairings into lexical items (because one lexical item can consist of several form-meaning pairings, e.g. PST *mik 'EYE' and PST *myak 'EYE)
export const lexicalItems = pgTable('lexical_items', {
  id: serial('id').primaryKey(),
  languagesId: integer('languages_id')
    .notNull()
    .references(() => languages.id, { onDelete: 'restrict' }),
  lemma: text('lemma').notNull(),
  partOfSpeech: partOfSpeech('part_of_speech'),
  etymologicalRemarks: text('etymological_remarks'),
  reconstructionStatus: reconstructionStatus('reconstruction_status'),
  etymologicalStatus: etymologicalStatus('etymological_status'),
  etymologicalSource: text('etymological_source'),
  stedtId: text('stedt_id'),
  notes: text('notes'),
  sourceId: integer('source_id')
    .notNull()
    .references(() => sources.id, { onDelete: 'restrict' }),
})

// records segments of compounded lexical items
export const lexicalItemsSegments = pgTable('lexical_items_segments', {
  id: serial('id').primaryKey(),
  compoundLexicalItemsId: integer('compound_lexical_items_id')
    .notNull()
    .references(() => lexicalItems.id, { onDelete: 'restrict' }),
  componentLexicalItemsId: integer('component_lexical_items_id').references(
    () => lexicalItems.id,
    { onDelete: 'restrict' },
  ),
  index: integer('index'),
  segmentForm: text('segment_form'),
})

// assigns members to cognate sets
export const cognateSetMembers = pgTable(
  'cognate_set_members',
  {
    id: serial('id').primaryKey(),
    lexicalItemsId: integer('lexical_items_id')
      .notNull()
      .references(() => lexicalItems.id, { onDelete: 'restrict' }),
    cognateSetsId: integer('cognate_sets_id')
      .notNull()
      .references(() => cognateSets.id, { onDelete: 'restrict' }),
    membershipStatus:
      membershipStatus('membership_status').default('confident'),
    sourceId: integer('source_id').references(() => sources.id, {
      onDelete: 'restrict',
    }),
    notes: text('notes'),
  },
  (t) => [
    // prevent the same lexical item from being added twice to the same cognate set
    unique('csm_item_set_unique').on(t.lexicalItemsId, t.cognateSetsId),
  ],
)

// records sources
export const sources = pgTable('sources', {
  id: serial('id').primaryKey(),
  bibkey: text('bibkey').notNull(),
})

// records cognate sets
export const cognateSets = pgTable('cognate_sets', {
  id: serial('id').primaryKey(),
  himalexId: text('himalex_id'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
