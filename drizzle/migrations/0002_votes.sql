CREATE TYPE "public"."feedback_section" AS ENUM('summary', 'career', 'story', 'scores', 'sport', 'achievements', 'photo');--> statement-breakpoint
CREATE TYPE "public"."vote_direction" AS ENUM('higher', 'lower');--> statement-breakpoint
CREATE TABLE "athlete_vote" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"athlete_slug" text NOT NULL,
	"direction" "vote_direction" NOT NULL,
	"reason" varchar(1000) NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "feedback" ADD COLUMN "section" "feedback_section";--> statement-breakpoint
ALTER TABLE "athlete_vote" ADD CONSTRAINT "athlete_vote_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "athlete_vote_user_athlete_idx" ON "athlete_vote" USING btree ("user_id","athlete_slug");--> statement-breakpoint
CREATE INDEX "athlete_vote_athlete_idx" ON "athlete_vote" USING btree ("athlete_slug");