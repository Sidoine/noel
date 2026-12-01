CREATE TABLE "gift_idea_notes" (
	"idea_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gift_idea_notes_idea_id_author_id_pk" PRIMARY KEY("idea_id","author_id")
);
--> statement-breakpoint
ALTER TABLE "gift_ideas" ADD COLUMN "bought_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "gift_ideas" ADD COLUMN "added_by_id" uuid;--> statement-breakpoint
ALTER TABLE "gift_ideas" ADD COLUMN "added_only_for_adder" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "gift_idea_notes" ADD CONSTRAINT "gift_idea_notes_idea_id_gift_ideas_id_fk" FOREIGN KEY ("idea_id") REFERENCES "public"."gift_ideas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_idea_notes" ADD CONSTRAINT "gift_idea_notes_author_id_members_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_ideas" ADD CONSTRAINT "gift_ideas_added_by_id_members_id_fk" FOREIGN KEY ("added_by_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;