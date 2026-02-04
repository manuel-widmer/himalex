CREATE TYPE "public"."formStatus" AS ENUM('accepted', 'speculative', 'tentative');--> statement-breakpoint
CREATE TYPE "public"."language_level" AS ENUM('family', 'meso', 'language', 'dialect');--> statement-breakpoint
CREATE TYPE "public"."membershipStatus" AS ENUM('accepted', 'speculative', 'tentative');--> statement-breakpoint
CREATE TYPE "public"."part_of_speech" AS ENUM('adjective', 'noun', 'verb');--> statement-breakpoint
CREATE TABLE "cognate_set_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"lexical_items_id" integer NOT NULL,
	"cognate_sets_id" integer NOT NULL,
	"membership_status" "membershipStatus" DEFAULT 'accepted' NOT NULL,
	"source_id" integer,
	"notes" text,
	CONSTRAINT "csm_item_set_unique" UNIQUE("lexical_items_id","cognate_sets_id")
);
--> statement-breakpoint
CREATE TABLE "cognate_sets" (
	"id" serial PRIMARY KEY NOT NULL,
	"himalex_id" text,
	"notes" text,
	"stedt_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "concepts" (
	"id" serial PRIMARY KEY NOT NULL,
	"concept" text NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "form_meaning_pairings" (
	"id" serial PRIMARY KEY NOT NULL,
	"forms_id" integer NOT NULL,
	"meanings_id" integer NOT NULL,
	"lexical_items_id" integer NOT NULL,
	"form_status" "formStatus" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forms" (
	"id" serial PRIMARY KEY NOT NULL,
	"form" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"glottocode" text NOT NULL,
	"iso_639_3" text,
	"abbreviation" text NOT NULL,
	"level" "language_level" NOT NULL,
	"clade" text,
	"subclade" text,
	"parent_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "languages_glottocode_unique" UNIQUE("glottocode"),
	CONSTRAINT "languages_iso_639_3_unique" UNIQUE("iso_639_3")
);
--> statement-breakpoint
CREATE TABLE "lexical_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"languages_id" integer NOT NULL,
	"lemma" text NOT NULL,
	"partOfSpeech" "part_of_speech",
	"notes" text,
	"source_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lexical_items_segments" (
	"id" serial PRIMARY KEY NOT NULL,
	"compound_lexical_items_id" integer NOT NULL,
	"component_lexical_items_id" integer,
	"index" integer,
	"segment_form" text
);
--> statement-breakpoint
CREATE TABLE "meanings" (
	"id" serial PRIMARY KEY NOT NULL,
	"gloss" text NOT NULL,
	"concepts_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"bibkey" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "todos" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "cognate_set_members" ADD CONSTRAINT "cognate_set_members_lexical_items_id_lexical_items_id_fk" FOREIGN KEY ("lexical_items_id") REFERENCES "public"."lexical_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cognate_set_members" ADD CONSTRAINT "cognate_set_members_cognate_sets_id_cognate_sets_id_fk" FOREIGN KEY ("cognate_sets_id") REFERENCES "public"."cognate_sets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cognate_set_members" ADD CONSTRAINT "cognate_set_members_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_meaning_pairings" ADD CONSTRAINT "form_meaning_pairings_forms_id_forms_id_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_meaning_pairings" ADD CONSTRAINT "form_meaning_pairings_meanings_id_meanings_id_fk" FOREIGN KEY ("meanings_id") REFERENCES "public"."meanings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_meaning_pairings" ADD CONSTRAINT "form_meaning_pairings_lexical_items_id_lexical_items_id_fk" FOREIGN KEY ("lexical_items_id") REFERENCES "public"."lexical_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "languages" ADD CONSTRAINT "languages_parent_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."languages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lexical_items" ADD CONSTRAINT "lexical_items_languages_id_languages_id_fk" FOREIGN KEY ("languages_id") REFERENCES "public"."languages"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lexical_items" ADD CONSTRAINT "lexical_items_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lexical_items_segments" ADD CONSTRAINT "lexical_items_segments_compound_lexical_items_id_lexical_items_id_fk" FOREIGN KEY ("compound_lexical_items_id") REFERENCES "public"."lexical_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lexical_items_segments" ADD CONSTRAINT "lexical_items_segments_component_lexical_items_id_lexical_items_id_fk" FOREIGN KEY ("component_lexical_items_id") REFERENCES "public"."lexical_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meanings" ADD CONSTRAINT "meanings_concepts_id_concepts_id_fk" FOREIGN KEY ("concepts_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;