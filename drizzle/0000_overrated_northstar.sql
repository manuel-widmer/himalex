CREATE TYPE "public"."etymon_type" AS ENUM('allofam', 'primary');--> statement-breakpoint
CREATE TYPE "public"."language_level" AS ENUM('family', 'meso', 'language', 'dialect');--> statement-breakpoint
CREATE TYPE "public"."morph_type" AS ENUM('compound', 'simplex');--> statement-breakpoint
CREATE TYPE "public"."relation_type" AS ENUM('accepted', 'speculative', 'tentative');--> statement-breakpoint
CREATE TABLE "attestation_segments" (
	"id" serial PRIMARY KEY NOT NULL,
	"attestation_id" integer NOT NULL,
	"index" integer NOT NULL,
	"segment_form" text,
	"concept_id" integer NOT NULL,
	CONSTRAINT "attestation_segments_attestation_id_index_unique" UNIQUE("attestation_id","index")
);
--> statement-breakpoint
CREATE TABLE "attestations" (
	"id" serial PRIMARY KEY NOT NULL,
	"concept_id" integer NOT NULL,
	"language_id" integer NOT NULL,
	"form" text NOT NULL,
	"gloss" text NOT NULL,
	"source_id" integer NOT NULL,
	"uncertain" boolean DEFAULT false NOT NULL,
	"loan" boolean DEFAULT false NOT NULL,
	"loan_source" text,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "concept_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"source_concept" integer NOT NULL,
	"reflex_concept" integer NOT NULL,
	"morph_type" "morph_type" NOT NULL,
	"relation_type" "relation_type" NOT NULL,
	"position" integer,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "concepts" (
	"id" serial PRIMARY KEY NOT NULL,
	"proto_language_id" integer NOT NULL,
	"gloss" text NOT NULL,
	"part_of_speech" text,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "etyma" (
	"id" serial PRIMARY KEY NOT NULL,
	"concept_id" integer NOT NULL,
	"lemma" text NOT NULL,
	"lemma_normalized" text NOT NULL,
	"type" "etymon_type" NOT NULL,
	"source_id" integer NOT NULL,
	"uncertain" boolean DEFAULT false NOT NULL,
	"loan" boolean DEFAULT false NOT NULL,
	"loan_source" text,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "etyma_segments" (
	"id" serial PRIMARY KEY NOT NULL,
	"etymon_id" integer NOT NULL,
	"index" integer NOT NULL,
	"segment_form" text,
	"concept_id" integer NOT NULL,
	CONSTRAINT "etyma_segments_etymon_id_index_unique" UNIQUE("etymon_id","index")
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"glottocode" text NOT NULL,
	"iso_639_3" text,
	"abbreviation" text NOT NULL,
	"level" "language_level" NOT NULL,
	"parent_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "languages_glottocode_unique" UNIQUE("glottocode"),
	CONSTRAINT "languages_iso_639_3_unique" UNIQUE("iso_639_3")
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
ALTER TABLE "attestation_segments" ADD CONSTRAINT "attestation_segments_attestation_id_attestations_id_fk" FOREIGN KEY ("attestation_id") REFERENCES "public"."attestations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestation_segments" ADD CONSTRAINT "attestation_segments_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestations" ADD CONSTRAINT "attestations_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestations" ADD CONSTRAINT "attestations_language_id_languages_id_fk" FOREIGN KEY ("language_id") REFERENCES "public"."languages"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestations" ADD CONSTRAINT "attestations_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_links" ADD CONSTRAINT "concept_links_source_concept_concepts_id_fk" FOREIGN KEY ("source_concept") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_links" ADD CONSTRAINT "concept_links_reflex_concept_concepts_id_fk" FOREIGN KEY ("reflex_concept") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concepts" ADD CONSTRAINT "concepts_proto_language_id_languages_id_fk" FOREIGN KEY ("proto_language_id") REFERENCES "public"."languages"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "etyma" ADD CONSTRAINT "etyma_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "etyma" ADD CONSTRAINT "etyma_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "etyma_segments" ADD CONSTRAINT "etyma_segments_etymon_id_etyma_id_fk" FOREIGN KEY ("etymon_id") REFERENCES "public"."etyma"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "etyma_segments" ADD CONSTRAINT "etyma_segments_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "languages" ADD CONSTRAINT "languages_parent_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."languages"("id") ON DELETE set null ON UPDATE no action;