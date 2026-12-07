"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { families, giftIdeaNotes, giftIdeas, members, messages, memberPageVisits } from "@/db/schema";
import { canEditMemberPage, canViewIdea, getFamilyByToken } from "@/lib/data";
import { normalizeUrl } from "@/lib/format";
import { getSession, SESSION_COOKIE } from "@/lib/session";
import type { FormState } from "@/lib/form-state";

const TOKEN_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function randomToken(length = 10): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return out;
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function cleanName(value: FormDataEntryValue | null, max = 40): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

type AvatarResult = { value: string | null; error: string | null };

function parseAvatar(raw: FormDataEntryValue | null): AvatarResult {
  if (typeof raw !== "string") return { value: null, error: null };
  const value = raw.trim();
  if (!value) return { value: null, error: null };
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return { value: null, error: "Ce fichier image n'est pas reconnu." };
  }
  if (value.length > 1_900_000) {
    return { value: null, error: "Cette photo est trop lourde, choisis-en une autre." };
  }
  return { value, error: null };
}

function fail(error: string): FormState {
  return { error, ok: false, stamp: 0 };
}

function success(): FormState {
  return { error: null, ok: true, stamp: Date.now() };
}

async function setSessionCookie(sessionToken: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/");
  return session;
}

export async function createFamilyAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const familyName = cleanName(formData.get("familyName"), 48);
  const organizerName = cleanName(formData.get("memberName"), 40);
  const avatar = parseAvatar(formData.get("avatar"));

  if (!familyName) {
    return fail("Donne un nom à votre famille (ex. « La famille Martin »).");
  }
  if (!organizerName) {
    return fail("Indique ton prénom pour créer ton espace.");
  }
  if (avatar.error) return fail(avatar.error);

  const token = randomToken(10);
  let sessionToken = "";

  try {
    const [family] = await db
      .insert(families)
      .values({ name: familyName, token })
      .returning();

    const [member] = await db
      .insert(members)
      .values({
        familyId: family.id,
        name: organizerName,
        sessionToken: randomBytes(32).toString("hex"),
        avatarData: avatar.value,
        isOrganizer: true,
      })
      .returning();

    sessionToken = member.sessionToken;
  } catch {
    return fail("Impossible de créer le cercle pour le moment. Réessaie.");
  }

  await setSessionCookie(sessionToken);
  redirect(`/f/${token}`);
}

export async function signInAction(formData: FormData): Promise<void> {
  const familyToken = String(formData.get("familyToken") ?? "");
  const memberId = formData.get("memberId");
  const family = await getFamilyByToken(familyToken);
  if (!family) redirect("/");
  if (!isUuid(memberId)) redirect(`/f/${family.token}`);

  const rows = await db
    .select()
    .from(members)
    .where(and(eq(members.id, memberId), eq(members.familyId, family.id)))
    .limit(1);

  const member = rows[0];
  // Child pages are managed by a parent and have no sign-in of their own.
  if (!member || member.managedById) redirect(`/f/${family.token}`);

  await setSessionCookie(member.sessionToken);
  redirect(`/f/${family.token}`);
}

export async function addMemberAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const familyToken = String(formData.get("familyToken") ?? "");
  const name = cleanName(formData.get("name"), 40);
  const avatar = parseAvatar(formData.get("avatar"));

  const family = await getFamilyByToken(familyToken);
  if (!family) return fail("Ce lien de famille n'existe plus.");

  if (name.length < 2) return fail("Indique ton prénom (2 lettres minimum).");
  if (avatar.error) return fail(avatar.error);

  const existing = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.familyId, family.id), eq(members.name, name)))
    .limit(1);
  if (existing.length > 0) {
    return fail(
      "Quelqu'un porte déjà ce prénom dans le cercle. Choisis-le dans la liste.",
    );
  }

  const [member] = await db
    .insert(members)
    .values({
      familyId: family.id,
      name,
      sessionToken: randomBytes(32).toString("hex"),
      avatarData: avatar.value,
    })
    .returning();

  await setSessionCookie(member.sessionToken);
  redirect(`/f/${family.token}`);
}

export async function createChildAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const familyToken = String(formData.get("familyToken") ?? "");
  const name = cleanName(formData.get("name"), 40);
  const relation = cleanName(formData.get("relation"), 40);
  const avatar = parseAvatar(formData.get("avatar"));

  if (session.family.token !== familyToken) return fail("Session expirée.");
  if (name.length < 2) return fail("Indique le prénom (2 lettres minimum).");
  if (!relation) return fail("Indique son lien avec toi.");
  if (avatar.error) return fail(avatar.error);

  const existing = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.familyId, session.family.id), eq(members.name, name)))
    .limit(1);
  if (existing.length > 0) {
    return fail("Quelqu'un porte déjà ce prénom dans le cercle.");
  }

  await db.insert(members).values({
    familyId: session.family.id,
    name,
    // Never handed out: a child page cannot be signed into.
    sessionToken: randomBytes(32).toString("hex"),
    avatarData: avatar.value,
    managedById: session.member.id,
    managedRelation: relation,
  });

  revalidatePath(`/f/${familyToken}`);
  return success();
}

export async function updateManagedRelationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const memberId = formData.get("memberId");
  const relation = cleanName(formData.get("relation"), 40);

  if (!isUuid(memberId)) return fail("Cette page n'existe pas.");
  if (relation.length < 2) return fail("Précise son lien de parenté.");

  const [managedMember] = await db
    .select({ id: members.id })
    .from(members)
    .where(
      and(
        eq(members.id, memberId),
        eq(members.familyId, session.family.id),
        eq(members.managedById, session.member.id),
      ),
    )
    .limit(1);
  if (!managedMember) return fail("Tu ne peux pas modifier ce proche.");

  await db
    .update(members)
    .set({ managedRelation: relation })
    .where(eq(members.id, managedMember.id));

  revalidatePath(`/f/${session.family.token}`);
  revalidatePath(`/f/${session.family.token}/m/${managedMember.id}`);
  return success();
}

export async function updateManagedMemberNameAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const memberId = formData.get("memberId");
  const name = cleanName(formData.get("name"), 40);

  if (!isUuid(memberId)) return fail("Cette page n'existe pas.");
  if (name.length < 2) return fail("Le prénom doit faire au moins 2 lettres.");

  const [managedMember] = await db
    .select({ id: members.id })
    .from(members)
    .where(
      and(
        eq(members.id, memberId),
        eq(members.familyId, session.family.id),
        eq(members.managedById, session.member.id),
      ),
    )
    .limit(1);
  if (!managedMember) return fail("Tu ne peux pas modifier ce proche.");

  const duplicate = await db
    .select({ id: members.id })
    .from(members)
    .where(
      and(
        eq(members.familyId, session.family.id),
        eq(members.name, name),
        ne(members.id, managedMember.id),
      ),
    )
    .limit(1);
  if (duplicate.length > 0) {
    return fail("Quelqu'un porte déjà ce prénom dans le cercle.");
  }

  await db
    .update(members)
    .set({ name })
    .where(eq(members.id, managedMember.id));

  revalidatePath(`/f/${session.family.token}`);
  revalidatePath(`/f/${session.family.token}/m/${managedMember.id}`);
  return success();
}

export async function markMemberPageVisitedAction(memberId: string): Promise<void> {
  const session = await requireSession();
  if (!isUuid(memberId) || memberId === session.member.id) return;
  const [target] = await db.select({ id: members.id }).from(members)
    .where(and(eq(members.id, memberId), eq(members.familyId, session.family.id))).limit(1);
  if (!target) return;
  await db.insert(memberPageVisits).values({ viewerId: session.member.id, memberId })
    .onConflictDoUpdate({ target: [memberPageVisits.viewerId, memberPageVisits.memberId], set: { visitedAt: new Date() } });
}

export async function leaveFamilyAction(formData: FormData): Promise<void> {
  const familyToken = String(formData.get("familyToken") ?? "");
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect(familyToken ? `/f/${familyToken}` : "/");
}

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const name = cleanName(formData.get("name"), 40);
  const removeAvatar = formData.get("removeAvatar") === "1";
  const avatar = parseAvatar(formData.get("avatar"));

  if (name.length < 2) return fail("Ton prénom doit faire au moins 2 lettres.");
  if (avatar.error) return fail(avatar.error);

  await db
    .update(members)
    .set({
      name,
      ...(removeAvatar ? { avatarData: null } : {}),
      ...(!removeAvatar && avatar.value ? { avatarData: avatar.value } : {}),
    })
    .where(eq(members.id, session.member.id));

  revalidatePath(`/f/${session.family.token}`);
  revalidatePath(`/f/${session.family.token}/m/${session.member.id}`);
  return success();
}

export async function updateMemberAvatarAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const memberId = formData.get("memberId");
  if (!isUuid(memberId) || !(await canEditMemberPage(session.member.id, memberId))) {
    return fail("Tu ne peux pas changer ce portrait.");
  }
  const avatar = parseAvatar(formData.get("avatar"));
  if (avatar.error) return fail(avatar.error);
  if (!avatar.value) return fail("Choisis une image.");

  await db
    .update(members)
    .set({ avatarData: avatar.value })
    .where(and(eq(members.id, memberId), eq(members.familyId, session.family.id)));

  revalidatePath(`/f/${session.family.token}`);
  revalidatePath(`/f/${session.family.token}/m/${memberId}`);
  return success();
}

export async function addIdeaAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const familyToken = String(formData.get("familyToken") ?? "");
  const memberId = formData.get("memberId");
  const title = cleanName(formData.get("title"), 140);
  const rawUrl = String(formData.get("url") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 600);
  const price = cleanName(formData.get("price"), 24);
  const onlyForMe = formData.get("visibility") === "adder_only";

  if (session.family.token !== familyToken) return fail("Session expirée.");
  if (!isUuid(memberId)) return fail("Cette page n'existe pas.");

  const target = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.id, memberId), eq(members.familyId, session.family.id)))
    .limit(1);
  if (target.length === 0) return fail("Cette page n'existe pas.");

  // Someone adding to another page leaves a secret idea: the owner never sees it.
  const isSecret = !(await canEditMemberPage(session.member.id, memberId));

  if (title.length < 2) return fail("Décris l'idée en quelques mots.");

  const url = normalizeUrl(rawUrl);
  if (rawUrl && !url) {
    return fail("Ce lien ne semble pas valide (ex. www.boutique.fr/…).");
  }

  await db.insert(giftIdeas).values({
    familyId: session.family.id,
    ownerId: memberId,
    title,
    url,
    note: note || null,
    price: price || null,
    addedById: isSecret ? session.member.id : null,
    addedOnlyForAdder: isSecret && onlyForMe,
  });

  revalidatePath(`/f/${familyToken}/m/${memberId}`);
  revalidatePath(`/f/${familyToken}`);
  return success();
}

export async function editIdeaAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const ideaId = formData.get("ideaId");
  if (!isUuid(ideaId)) return fail("Cette idée n'existe pas.");

  const rows = await db
    .select()
    .from(giftIdeas)
    .where(
      and(eq(giftIdeas.id, ideaId), eq(giftIdeas.familyId, session.family.id)),
    )
    .limit(1);
  const idea = rows[0];
  if (!idea) return fail("Cette idée n'existe pas.");

  const canManage = await canEditMemberPage(session.member.id, idea.ownerId);
  const isAdder = idea.addedById === session.member.id;
  if (!(await canViewIdea(idea, session.member.id)) || (!canManage && !isAdder)) {
    return fail("Tu ne peux pas modifier cette idée.");
  }

  const title = cleanName(formData.get("title"), 140);
  const rawUrl = String(formData.get("url") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 600);
  const price = cleanName(formData.get("price"), 24);

  if (title.length < 2) return fail("Décris l'idée en quelques mots.");

  const url = normalizeUrl(rawUrl);
  if (rawUrl && !url) {
    return fail("Ce lien ne semble pas valide (ex. www.boutique.fr/…).");
  }

  await db
    .update(giftIdeas)
    .set({ title, url, note: note || null, price: price || null })
    .where(
      and(eq(giftIdeas.id, idea.id), eq(giftIdeas.familyId, session.family.id)),
    );

  revalidatePath(`/f/${session.family.token}/m/${idea.ownerId}`);
  revalidatePath(`/f/${session.family.token}`);
  return success();
}

export async function deleteIdeaAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const ideaId = formData.get("ideaId");
  if (!isUuid(ideaId)) return;

  const rows = await db
    .select()
    .from(giftIdeas)
    .where(
      and(eq(giftIdeas.id, ideaId), eq(giftIdeas.familyId, session.family.id)),
    )
    .limit(1);
  const idea = rows[0];
  if (!idea) return;

  const canManage = await canEditMemberPage(session.member.id, idea.ownerId);
  // The member who added a secret idea can always take it back.
  const isAdder = idea.addedById === session.member.id;
  if (!(await canViewIdea(idea, session.member.id)) || (!canManage && !isAdder)) {
    return;
  }

  await db.delete(giftIdeas).where(eq(giftIdeas.id, idea.id));

  revalidatePath(`/f/${session.family.token}/m/${idea.ownerId}`);
  revalidatePath(`/f/${session.family.token}`);
}

export async function toggleReservationAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const ideaId = formData.get("ideaId");
  if (!isUuid(ideaId)) return;

  const rows = await db
    .select()
    .from(giftIdeas)
    .where(
      and(eq(giftIdeas.id, ideaId), eq(giftIdeas.familyId, session.family.id)),
    )
    .limit(1);
  const idea = rows[0];
  if (!idea) return;

  // Nobody reserves a gift on their own page, nor a secret idea they cannot see.
  if (idea.ownerId === session.member.id) return;
  if (!(await canViewIdea(idea, session.member.id))) return;

  if (idea.purchasedById === session.member.id) {
    await db
      .update(giftIdeas)
      .set({ purchasedById: null, purchasedAt: null, boughtAt: null })
      .where(eq(giftIdeas.id, idea.id));
  } else if (!idea.purchasedById) {
    await db
      .update(giftIdeas)
      .set({ purchasedById: session.member.id, purchasedAt: new Date() })
      .where(eq(giftIdeas.id, idea.id));
  } else {
    return;
  }

  revalidatePath(`/f/${session.family.token}/m/${idea.ownerId}`);
  revalidatePath(`/f/${session.family.token}`);
}

/** Only the member who reserved the gift can mark it as really bought. */
export async function toggleBoughtAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const ideaId = formData.get("ideaId");
  if (!isUuid(ideaId)) return;

  const rows = await db
    .select()
    .from(giftIdeas)
    .where(
      and(eq(giftIdeas.id, ideaId), eq(giftIdeas.familyId, session.family.id)),
    )
    .limit(1);
  const idea = rows[0];
  if (!idea || idea.purchasedById !== session.member.id) return;

  await db
    .update(giftIdeas)
    .set({ boughtAt: idea.boughtAt ? null : new Date() })
    .where(eq(giftIdeas.id, idea.id));

  revalidatePath(`/f/${session.family.token}/m/${idea.ownerId}`);
  revalidatePath(`/f/${session.family.token}`);
}

/** A personal note, only ever shown to its author. An empty note removes it. */
export async function saveIdeaNoteAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const ideaId = formData.get("ideaId");
  const body = String(formData.get("body") ?? "").trim().slice(0, 600);
  if (!isUuid(ideaId)) return;

  const rows = await db
    .select()
    .from(giftIdeas)
    .where(
      and(eq(giftIdeas.id, ideaId), eq(giftIdeas.familyId, session.family.id)),
    )
    .limit(1);
  const idea = rows[0];
  if (!idea || !(await canViewIdea(idea, session.member.id))) return;

  if (body) {
    await db
      .insert(giftIdeaNotes)
      .values({ ideaId: idea.id, authorId: session.member.id, body })
      .onConflictDoUpdate({
        target: [giftIdeaNotes.ideaId, giftIdeaNotes.authorId],
        set: { body, updatedAt: new Date() },
      });
  } else {
    await db
      .delete(giftIdeaNotes)
      .where(
        and(
          eq(giftIdeaNotes.ideaId, idea.id),
          eq(giftIdeaNotes.authorId, session.member.id),
        ),
      );
  }

  revalidatePath(`/f/${session.family.token}/m/${idea.ownerId}`);
}

export async function addMessageAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const familyToken = String(formData.get("familyToken") ?? "");
  const aboutMemberId = formData.get("aboutMemberId");
  const body = String(formData.get("body") ?? "").trim().slice(0, 1200);

  if (session.family.token !== familyToken) return fail("Session expirée.");
  if (!isUuid(aboutMemberId)) return fail("Discussion introuvable.");
  if (aboutMemberId === session.member.id) {
    return fail("Cette discussion est réservée aux autres membres 🙂");
  }
  if (body.length < 1) return fail("Écris un petit message avant d'envoyer.");

  const target = await db
    .select({ id: members.id })
    .from(members)
    .where(
      and(eq(members.id, aboutMemberId), eq(members.familyId, session.family.id)),
    )
    .limit(1);
  if (target.length === 0) return fail("Ce membre n'existe plus.");

  await db.insert(messages).values({
    familyId: session.family.id,
    aboutMemberId,
    authorId: session.member.id,
    body,
  });

  revalidatePath(`/f/${familyToken}/m/${aboutMemberId}`);
  return success();
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const messageId = formData.get("messageId");
  if (!isUuid(messageId)) return;

  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.id, messageId))
    .limit(1);
  const message = rows[0];
  if (!message) return;
  if (message.authorId !== session.member.id) return;

  await db
    .delete(messages)
    .where(
      and(eq(messages.id, messageId), eq(messages.authorId, session.member.id)),
    );

  revalidatePath(`/f/${session.family.token}/m/${message.aboutMemberId}`);
}
