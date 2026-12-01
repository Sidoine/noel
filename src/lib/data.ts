import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  families,
  giftIdeaNotes,
  giftIdeas,
  members,
  messages,
  type Family,
} from "@/db/schema";

export async function getFamilyByToken(token: string): Promise<Family | null> {
  const rows = await db
    .select()
    .from(families)
    .where(eq(families.token, token))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * True when the viewer may manage the member's gift ideas: their own page,
 * or the page of a child they manage. Managers act as the owner, so they
 * never see the reservations or the discussion of that page.
 */
export async function canEditMemberPage(
  viewerId: string,
  memberId: string,
): Promise<boolean> {
  if (viewerId === memberId) return true;
  const rows = await db
    .select({ managedById: members.managedById })
    .from(members)
    .where(eq(members.id, memberId))
    .limit(1);
  return rows[0]?.managedById === viewerId;
}

type IdeaVisibility = {
  ownerId: string;
  addedById: string | null;
  addedOnlyForAdder: boolean;
};

/**
 * Ideas added by someone else are hidden from the owner of the page, and from
 * the parents who manage it (they act as the owner). Others see them, unless
 * the adder chose to keep them for themselves.
 */
export function isIdeaVisibleTo(
  idea: IdeaVisibility,
  viewerId: string,
  viewerActsAsOwner: boolean,
): boolean {
  if (!idea.addedById) return true;
  if (viewerActsAsOwner) return false;
  return idea.addedById === viewerId || !idea.addedOnlyForAdder;
}

export async function canViewIdea(
  idea: IdeaVisibility,
  viewerId: string,
): Promise<boolean> {
  const actsAsOwner = await canEditMemberPage(viewerId, idea.ownerId);
  return isIdeaVisibleTo(idea, viewerId, actsAsOwner);
}

export type MemberCard = {
  id: string;
  name: string;
  isOrganizer: boolean;
  managedById: string | null;
  hasAvatar: boolean;
  ideaCount: number;
  reservedCount: number;
};

export async function getMemberCards(familyId: string): Promise<MemberCard[]> {
  return db
    .select({
      id: members.id,
      name: members.name,
      isOrganizer: members.isOrganizer,
      managedById: members.managedById,
      hasAvatar: sql<boolean>`${members.avatarData} is not null`,
      // Secret ideas stay out of the cards: they would show up on the owner's card.
      ideaCount: sql<number>`count(${giftIdeas.id})::int`,
      reservedCount: sql<number>`count(${giftIdeas.purchasedById})::int`,
    })
    .from(members)
    .leftJoin(
      giftIdeas,
      and(eq(giftIdeas.ownerId, members.id), isNull(giftIdeas.addedById)),
    )
    .where(eq(members.familyId, familyId))
    .groupBy(members.id)
    .orderBy(desc(members.isOrganizer), asc(members.createdAt));
}

export type PurchaseView = {
  id: string;
  title: string;
  url: string | null;
  memberId: string;
  memberName: string;
  memberHasAvatar: boolean;
};

export async function getPurchasesByViewer(
  familyId: string,
  viewerId: string,
): Promise<PurchaseView[]> {
  return db
    .select({
      id: giftIdeas.id,
      title: giftIdeas.title,
      url: giftIdeas.url,
      memberId: members.id,
      memberName: members.name,
      memberHasAvatar: sql<boolean>`${members.avatarData} is not null`,
    })
    .from(giftIdeas)
    .innerJoin(members, eq(giftIdeas.ownerId, members.id))
    .where(
      and(
        eq(giftIdeas.familyId, familyId),
        eq(giftIdeas.purchasedById, viewerId),
      ),
    )
    .orderBy(desc(giftIdeas.purchasedAt));
}

export type IdeaView = {
  id: string;
  title: string;
  url: string | null;
  note: string | null;
  price: string | null;
  createdAt: Date;
  purchasedByViewer: boolean;
  reservedByName: string | null;
  reservedByHasAvatar: boolean;
  bought: boolean;
  addedByViewer: boolean;
  addedByName: string | null;
  addedOnlyForAdder: boolean;
  myNote: string | null;
};

export type MessageView = {
  id: string;
  body: string;
  createdAt: Date;
  authorId: string;
  authorName: string;
  authorHasAvatar: boolean;
  isViewer: boolean;
};

export type MemberDetail = {
  member: {
    id: string;
    name: string;
    isOrganizer: boolean;
    managedById: string | null;
    hasAvatar: boolean;
    createdAt: Date;
  };
  ideas: IdeaView[];
  messages: MessageView[];
};

export async function getMemberDetail(
  familyId: string,
  memberId: string,
  viewerId: string,
): Promise<MemberDetail | null> {
  const buyer = alias(members, "buyer");

  const memberRows = await db
    .select({
      id: members.id,
      name: members.name,
      isOrganizer: members.isOrganizer,
      managedById: members.managedById,
      hasAvatar: sql<boolean>`${members.avatarData} is not null`,
      createdAt: members.createdAt,
    })
    .from(members)
    .where(and(eq(members.id, memberId), eq(members.familyId, familyId)))
    .limit(1);

  const member = memberRows[0];
  if (!member) return null;

  const isOwner = member.id === viewerId;
  // The owner and their parent act as the owner: secret ideas stay hidden from them.
  const actsAsOwner = isOwner || member.managedById === viewerId;
  // Only the owner of the page never sees who reserves what.
  const hidesReservations = isOwner;

  const adder = alias(members, "adder");
  const ideaRows = await db
    .select({
      id: giftIdeas.id,
      title: giftIdeas.title,
      url: giftIdeas.url,
      note: giftIdeas.note,
      price: giftIdeas.price,
      createdAt: giftIdeas.createdAt,
      purchasedById: giftIdeas.purchasedById,
      boughtAt: giftIdeas.boughtAt,
      addedById: giftIdeas.addedById,
      addedOnlyForAdder: giftIdeas.addedOnlyForAdder,
      addedByName: adder.name,
      buyerName: buyer.name,
      buyerHasAvatar: sql<boolean>`${buyer.id} is not null and ${buyer.avatarData} is not null`,
    })
    .from(giftIdeas)
    .leftJoin(buyer, eq(giftIdeas.purchasedById, buyer.id))
    .leftJoin(adder, eq(giftIdeas.addedById, adder.id))
    .where(eq(giftIdeas.ownerId, memberId))
    .orderBy(desc(giftIdeas.createdAt));

  const visibleRows = ideaRows.filter((row) =>
    isIdeaVisibleTo(
      { ownerId: memberId, addedById: row.addedById, addedOnlyForAdder: row.addedOnlyForAdder },
      viewerId,
      actsAsOwner,
    ),
  );

  const noteRows =
    visibleRows.length > 0
      ? await db
          .select({ ideaId: giftIdeaNotes.ideaId, body: giftIdeaNotes.body })
          .from(giftIdeaNotes)
          .where(
            and(
              eq(giftIdeaNotes.authorId, viewerId),
              inArray(
                giftIdeaNotes.ideaId,
                visibleRows.map((row) => row.id),
              ),
            ),
          )
      : [];
  const myNoteByIdea = new Map(noteRows.map((row) => [row.ideaId, row.body]));

  const ideas: IdeaView[] = visibleRows.map((row) => ({
    id: row.id,
    title: row.title,
    url: row.url,
    note: row.note,
    price: row.price,
    createdAt: row.createdAt,
    purchasedByViewer: row.purchasedById === viewerId,
    // The owner must never know what is already bought for them.
    reservedByName:
      hidesReservations || !row.purchasedById ? null : row.buyerName,
    reservedByHasAvatar: hidesReservations ? false : Boolean(row.buyerHasAvatar),
    bought: !hidesReservations && Boolean(row.purchasedById) && row.boughtAt !== null,
    addedByViewer: row.addedById === viewerId,
    addedByName: row.addedById ? row.addedByName : null,
    addedOnlyForAdder: row.addedOnlyForAdder,
    myNote: myNoteByIdea.get(row.id) ?? null,
  }));

  let messagesView: MessageView[] = [];
  // The discussion stays hidden from the owner only; a parent can read it.
  if (!isOwner) {
    const author = alias(members, "author");
    const messageRows = await db
      .select({
        id: messages.id,
        body: messages.body,
        createdAt: messages.createdAt,
        authorId: author.id,
        authorName: author.name,
        authorHasAvatar: sql<boolean>`${author.avatarData} is not null`,
      })
      .from(messages)
      .innerJoin(author, eq(messages.authorId, author.id))
      .where(eq(messages.aboutMemberId, memberId))
      .orderBy(asc(messages.createdAt));

    messagesView = messageRows.map((row) => ({
      ...row,
      isViewer: row.authorId === viewerId,
    }));
  }

  return { member, ideas, messages: messagesView };
}
