CREATE TABLE "cognate_set_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"cognate_set_id" integer NOT NULL,
	"concept_id" integer NOT NULL,
	CONSTRAINT "cognate_set_members_cognate_set_concept_unique" UNIQUE("cognate_set_id","concept_id"),
	CONSTRAINT "cognate_set_members_concept_unique" UNIQUE("concept_id")
);
--> statement-breakpoint
CREATE TABLE "cognate_sets" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text,
	"notes" text,
	"status" "relation_type" DEFAULT 'accepted' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "concept_links" RENAME COLUMN "source_concept" TO "descendant_concept_id";--> statement-breakpoint
ALTER TABLE "concept_links" DROP CONSTRAINT "concept_links_source_concept_concepts_id_fk";
--> statement-breakpoint
ALTER TABLE "concept_links" DROP CONSTRAINT "concept_links_reflex_concept_concepts_id_fk";
--> statement-breakpoint
ALTER TABLE "concept_links" ALTER COLUMN "relation_type" SET DEFAULT 'accepted';--> statement-breakpoint
ALTER TABLE "attestations" ADD COLUMN "etymon_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "concept_links" ADD COLUMN "ancestor_concept_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "cognate_set_members" ADD CONSTRAINT "cognate_set_members_cognate_set_id_cognate_sets_id_fk" FOREIGN KEY ("cognate_set_id") REFERENCES "public"."cognate_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cognate_set_members" ADD CONSTRAINT "cognate_set_members_concept_id_concepts_id_fk" FOREIGN KEY ("concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attestations" ADD CONSTRAINT "attestations_etymon_id_etyma_id_fk" FOREIGN KEY ("etymon_id") REFERENCES "public"."etyma"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_links" ADD CONSTRAINT "concept_links_ancestor_concept_id_concepts_id_fk" FOREIGN KEY ("ancestor_concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_links" ADD CONSTRAINT "concept_links_descendant_concept_id_concepts_id_fk" FOREIGN KEY ("descendant_concept_id") REFERENCES "public"."concepts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concept_links" DROP COLUMN "reflex_concept";