CREATE TABLE "mail_sender" (
	"id" text PRIMARY KEY DEFAULT 'gmail' NOT NULL,
	"email" text NOT NULL,
	"refresh_token" text NOT NULL,
	"connected_at" timestamp DEFAULT now() NOT NULL
);
