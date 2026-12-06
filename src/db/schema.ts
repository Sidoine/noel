import {
  boolean,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/**
 * A family circle. Accessible through its secret token (the shared link).
 */
export const families = pgTable("families", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * A person in the family. The session token is stored in a cookie once
 * somebody picks their name (or adds themselves).
 * A child page (managedById set) is created and handled by a parent member;
 * the child never signs in.
 */
export const members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id")
    .notNull()
    .references(() => families.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sessionToken: text("session_token").notNull().unique(),
  avatarData: text("avatar_data"),
  isOrganizer: boolean("is_organizer").notNull().default(false),
  managedById: uuid("managed_by_id").references(
    (): AnyPgColumn => members.id,
    { onDelete: "set null" },
  ),
  managedRelation: text("managed_relation"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Last time a member opened another member's page, scoped to the viewer. */
export const memberPageVisits = pgTable(
  "member_page_visits",
  {
    viewerId: uuid("viewer_id").notNull().references(() => members.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
    visitedAt: timestamp("visited_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.viewerId, table.memberId] })],
);

/**
 * A gift idea added by a member on their own page.
 * purchasedById stays hidden from the owner of the idea (surprise!).
 */
export const giftIdeas = pgTable("gift_ideas", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id")
    .notNull()
    .references(() => families.id, { onDelete: "cascade" }),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  url: text("url"),
  note: text("note"),
  price: text("price"),
  purchasedById: uuid("purchased_by_id").references(() => members.id, {
    onDelete: "set null",
  }),
  purchasedAt: timestamp("purchased_at", { withTimezone: true }),
  /** Set by the buyer once the gift is really bought. */
  boughtAt: timestamp("bought_at", { withTimezone: true }),
  /** Set when another member adds the idea to this page; hidden from the owner. */
  addedById: uuid("added_by_id").references(() => members.id, {
    onDelete: "cascade",
  }),
  /** When true, only the member who added the idea can see it. */
  addedOnlyForAdder: boolean("added_only_for_adder").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * A personal note on a gift idea. Only its author ever sees it.
 */
export const giftIdeaNotes = pgTable(
  "gift_idea_notes",
  {
    ideaId: uuid("idea_id")
      .notNull()
      .references(() => giftIdeas.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.ideaId, table.authorId] })],
);

/**
 * The discussion attached to a member: everybody but the member themself
 * can write there ("j'ai pris les chaussettes", "il a déjà ça"...).
 */
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id")
    .notNull()
    .references(() => families.id, { onDelete: "cascade" }),
  aboutMemberId: uuid("about_member_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  authorId: uuid("author_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Family = typeof families.$inferSelect;
export type Member = typeof members.$inferSelect;
export type GiftIdea = typeof giftIdeas.$inferSelect;
export type Message = typeof messages.$inferSelect;
