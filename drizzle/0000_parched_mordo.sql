CREATE TABLE "plays" (
	"id" serial PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"date" date NOT NULL,
	"guesses" jsonb NOT NULL,
	"results" jsonb NOT NULL,
	"score" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plays_one_per_day" UNIQUE("player_id","date")
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"vote_date" date NOT NULL,
	"position" smallint NOT NULL,
	"text" text NOT NULL,
	"options" jsonb NOT NULL,
	"target_index" smallint NOT NULL,
	"seed_counts" jsonb NOT NULL,
	CONSTRAINT "questions_slot" UNIQUE("vote_date","position")
);
--> statement-breakpoint
CREATE TABLE "votes" (
	"question_id" integer NOT NULL,
	"player_id" uuid NOT NULL,
	"option_index" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "votes_one_per_player" UNIQUE("question_id","player_id"),
	CONSTRAINT "votes_option_nonneg" CHECK ("votes"."option_index" >= 0)
);
--> statement-breakpoint
ALTER TABLE "votes" ADD CONSTRAINT "votes_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "votes_question_idx" ON "votes" USING btree ("question_id");