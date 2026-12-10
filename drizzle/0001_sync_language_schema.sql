CREATE TYPE "public"."etymological_status" AS ENUM('genuine', 'borrowed', 'possibly borrowed');--> statement-breakpoint
CREATE TYPE "public"."language_status" AS ENUM('reconstructed', 'attested');--> statement-breakpoint
CREATE TYPE "public"."reconstruction_status" AS ENUM('confident', 'speculative', 'tentative');--> statement-breakpoint
ALTER TABLE "lexical_items" RENAME COLUMN "remarks" TO "etymological_remarks";--> statement-breakpoint
ALTER TABLE "languages" DROP CONSTRAINT "languages_glottocode_unique";--> statement-breakpoint
ALTER TABLE "languages" DROP CONSTRAINT "languages_iso_639_3_unique";--> statement-breakpoint
ALTER TYPE "public"."membership_status" RENAME VALUE 'accepted' TO 'confident';--> statement-breakpoint
ALTER TABLE "cognate_set_members" ALTER COLUMN "membership_status" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "languages" ALTER COLUMN "glottocode" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "language_status" "language_status" NOT NULL;--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "latitude" double precision;--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "longitude" double precision;--> statement-breakpoint
ALTER TABLE "lexical_items" ADD COLUMN "reconstruction_status" "reconstruction_status";--> statement-breakpoint
ALTER TABLE "lexical_items" ADD COLUMN "etymological_status" "etymological_status";--> statement-breakpoint
ALTER TABLE "lexical_items" ADD COLUMN "etymological_source" text;--> statement-breakpoint
ALTER TABLE "lexical_items" ADD COLUMN "stedt_id" text;--> statement-breakpoint
ALTER TABLE "cognate_sets" DROP COLUMN "stedt_id";--> statement-breakpoint
ALTER TABLE "form_meaning_pairings" DROP COLUMN "form_status";--> statement-breakpoint
DROP TYPE "public"."form_status";
