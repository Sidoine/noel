ALTER TABLE "members" ADD COLUMN "managed_relation" text;
--> statement-breakpoint
CREATE TABLE "member_page_visits" (
	"viewer_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"visited_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "member_page_visits_viewer_id_member_id_pk" PRIMARY KEY("viewer_id", "member_id")
);
--> statement-breakpoint
ALTER TABLE "member_page_visits" ADD CONSTRAINT "member_page_visits_viewer_id_members_id_fk" FOREIGN KEY ("viewer_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "member_page_visits" ADD CONSTRAINT "member_page_visits_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;
