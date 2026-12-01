import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { families, members, type Family, type Member } from "@/db/schema";

export const SESSION_COOKIE = "noel_member";

export type Session = { member: Member; family: Family };

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await db
    .select({ member: members, family: families })
    .from(members)
    .innerJoin(families, eq(members.familyId, families.id))
    .where(eq(members.sessionToken, token))
    .limit(1);

  return rows[0] ?? null;
}

export async function getSessionForFamily(
  familyId: string,
): Promise<Session | null> {
  const session = await getSession();
  if (!session) return null;
  if (session.family.id !== familyId) return null;
  return session;
}
