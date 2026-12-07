import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AddIdeaForm } from "@/components/AddIdeaForm";
import { Avatar } from "@/components/Avatar";
import { AvatarUploader } from "@/components/AvatarUploader";
import { EditableManagedName } from "@/components/EditableManagedName";
import { EditManagedRelationForm } from "@/components/EditManagedRelationForm";
import { FamilyHeader } from "@/components/FamilyHeader";
import { IdeaList } from "@/components/IdeaList";
import { MessageComposer } from "@/components/MessageComposer";
import { MessageList } from "@/components/MessageList";
import { VisitTracker } from "@/components/VisitTracker";
import { cardClass } from "@/components/ui";
import { getFamilyByToken, getMemberDetail } from "@/lib/data";
import { plural } from "@/lib/format";
import { getSessionForFamily } from "@/lib/session";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PageProps = { params: Promise<{ token: string; memberId: string }> };

export default async function MemberPage({ params }: PageProps) {
  const { token, memberId } = await params;
  const family = await getFamilyByToken(token);
  if (!family) notFound();
  if (!UUID_RE.test(memberId)) notFound();

  const session = await getSessionForFamily(family.id);
  if (!session) redirect(`/f/${token}`);

  const detail = await getMemberDetail(
    family.id,
    memberId,
    session.member.id,
  );
  if (!detail) notFound();

  const isOwner = detail.member.id === session.member.id;
  // The member who manages this page sees it the way the owner does.
  const managesChild = detail.member.managedById === session.member.id;
  const canEdit = isOwner || managesChild;
  const firstName = detail.member.name.split(" ")[0];

  return (
    <div className="relative min-h-screen pb-20">
      <div className="paper-texture pointer-events-none absolute inset-0" />
      <div className="relative">
        <FamilyHeader
          familyToken={family.token}
          familyName={family.name}
          member={{
            id: session.member.id,
            name: session.member.name,
            hasAvatar: Boolean(session.member.avatarData),
          }}
        />

        <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-5">
          {!isOwner && !managesChild ? <VisitTracker memberId={detail.member.id} /> : null}
          <Link
            href={`/f/${family.token}`}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45 transition hover:text-forest"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Toutes les pages
          </Link>

          <section
            className={`${cardClass} relative mt-3 overflow-hidden p-5 sm:p-7`}
          >
            <div className="paper-texture pointer-events-none absolute inset-0 opacity-70" />
            <div className="relative flex flex-wrap items-start gap-5">
              {canEdit ? (
                <AvatarUploader
                  memberId={detail.member.id}
                  name={detail.member.name}
                  hasAvatar={detail.member.hasAvatar}
                />
              ) : (
                <Avatar
                  memberId={detail.member.id}
                  name={detail.member.name}
                  hasAvatar={detail.member.hasAvatar}
                  size="hero"
                  className="ring-4 ring-paper"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                      canEdit
                        ? "bg-forest text-cream"
                        : "border border-line bg-cream text-ink/50"
                    }`}
                  >
                    {isOwner
                      ? "Ta page"
                      : managesChild
                        ? "Page gérée par toi"
                        : "Liste de cadeaux"}
                  </span>
                  {detail.member.isOrganizer ? (
                    <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/45">
                      Organisateur
                    </span>
                  ) : null}
                  {detail.member.managedById ? (
                    managesChild ? (
                      <EditManagedRelationForm
                        memberId={detail.member.id}
                        name={detail.member.name}
                        relation={detail.member.managedRelation ?? ""}
                      />
                    ) : (
                      <span className="inline-flex rounded-full bg-gold/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-forest-dark">
                        {detail.member.managedRelation || "Lien à préciser"}
                      </span>
                    )
                  ) : null}
                  <span className="text-[11px] text-ink/40">
                    {plural(detail.ideas.length, "idée", "idées")}
                  </span>
                </div>
                <EditableManagedName
                  memberId={detail.member.id}
                  name={detail.member.name}
                  canEdit={managesChild}
                />
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/55">
                  {canEdit
                    ? isOwner
                      ? "Dépose ici tout ce qui te ferait plaisir. La famille peut réserver chaque idée, mais ces réservations restent invisibles pour toi : la surprise est sauve."
                        : `Tu gères les idées de ${firstName}. Tu peux ajouter des idées, suivre la discussion et réserver comme les autres. ${firstName} ne verra jamais ces réservations.`
                    : `Voici les envies de ${firstName}. Marque ce que tu offres pour éviter les doublons — ${firstName} ne verra jamais ces réservations. Tu peux aussi glisser une idée secrète que ${firstName} ne verra pas.`}
                </p>
              </div>
            </div>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div className="space-y-5">
              <AddIdeaForm
                familyToken={family.token}
                memberId={detail.member.id}
                secret={!canEdit}
                ownerName={firstName}
              />

              <section className="rounded-3xl border border-line/80 bg-paper/70 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold text-forest-dark">
                    {isOwner ? "Mes idées" : `Les idées de ${firstName}`}
                  </h2>
                  {isOwner ? (
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink/35">
                      privé côté réservations
                    </span>
                  ) : null}
                </div>
                <div className="mt-4">
                  <IdeaList
                    ideas={detail.ideas}
                    isOwner={isOwner}
                    canManage={canEdit}
                    ownerName={isOwner ? "toi" : firstName}
                  />
                </div>
              </section>
            </div>

            <div className="space-y-4 lg:sticky lg:top-20">
              {isOwner ? (
                <>
                  <section className="rounded-3xl border border-line/80 bg-forest p-5 text-cream">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream/10 text-gold">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-5 w-5"
                          aria-hidden="true"
                        >
                          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                          <path d="M4 4l16 16" />
                        </svg>
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-semibold">
                          La discussion est masquée
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-cream/70">
                          Les autres membres peuvent discuter et s’organiser sur
                          cette page. Pour préserver la surprise, tu ne peux ni
                          lire leurs messages, ni voir ce qui est déjà réservé.
                        </p>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-3xl border border-line/80 bg-paper p-5">
                    <h2 className="font-display text-lg font-semibold text-forest-dark">
                      Trois conseils
                    </h2>
                    <ul className="mt-3 space-y-3 text-[13px] leading-relaxed text-ink/60">
                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terra" />
                        Dépose 3 à 5 idées, avec des budgets variés : tout le
                        monde peut participer.
                      </li>
                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        Ajoute un lien précis et la taille ou la couleur qui te
                        plaît.
                      </li>
                      <li className="flex gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                        Tu peux revenir compléter ta liste à tout moment avec le
                        lien de la famille.
                      </li>
                    </ul>
                  </section>
                </>
              ) : (
                <section className="rounded-3xl border border-line/80 bg-paper p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-forest-dark">
                        La discussion
                      </h2>
                      <p className="mt-0.5 text-[11px] text-ink/45">
                        Coordonnez-vous, {firstName} ne voit rien.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-forest">
                      🔒 secret
                    </span>
                  </div>
                  <div className="mt-4">
                    <MessageList messages={detail.messages} />
                  </div>
                  <div className="mt-4">
                    <MessageComposer
                      familyToken={family.token}
                      aboutMemberId={detail.member.id}
                      ownerName={firstName}
                      viewer={{
                        id: session.member.id,
                        name: session.member.name,
                        hasAvatar: Boolean(session.member.avatarData),
                      }}
                    />
                  </div>
                </section>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
