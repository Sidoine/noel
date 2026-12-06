import Link from "next/link";
import { notFound } from "next/navigation";
import { AddChildForm } from "@/components/AddChildForm";
import { Avatar, AvatarStack } from "@/components/Avatar";
import { Brand } from "@/components/Brand";
import { FamilyHeader } from "@/components/FamilyHeader";
import { EditManagedRelationForm } from "@/components/EditManagedRelationForm";
import { JoinPanel } from "@/components/JoinPanel";
import { ShareBox } from "@/components/ShareBox";
import { buttonGhost, cardClass, chipClass } from "@/components/ui";
import {
  getFamilyByToken,
  getMemberCards,
  getPurchasesByViewer,
  type MemberCard,
} from "@/lib/data";
import { hostOf, plural } from "@/lib/format";
import { getSessionForFamily } from "@/lib/session";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ token: string }> };

export default async function FamilyPage({ params }: PageProps) {
  const { token } = await params;
  const family = await getFamilyByToken(token);
  if (!family) notFound();

  const session = await getSessionForFamily(family.id);
  const members = await getMemberCards(family.id, session?.member.id);

  if (!session) {
    return (
      <div className="relative min-h-screen overflow-hidden pb-16">
        <div className="paper-texture pointer-events-none absolute inset-0" />
        <header className="relative mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Brand />
          <Link href="/" className={`${buttonGhost} text-xs`}>
            Créer un autre cercle
          </Link>
        </header>

        <main className="relative mx-auto max-w-5xl px-5">
          <div className="flex flex-col items-center text-center">
            <span className={chipClass}>
              <span className="h-1.5 w-1.5 rounded-full bg-forest" />
              Cercle privé · accès par lien secret
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-forest-dark sm:text-5xl">
              {family.name}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/55">
              Bienvenue ! Ici, chacun dépose ses idées cadeaux et la famille
              s’organise sans vendre la mèche. Commence par choisir ton prénom.
            </p>
            <div className="mt-5">
              <AvatarStack
                people={members.map((member) => ({
                  id: member.id,
                  name: member.name,
                  hasAvatar: member.hasAvatar,
                }))}
              />
            </div>
          </div>

          <div className={`${cardClass} mt-8 p-5 sm:p-7`}>
            <JoinPanel
              familyToken={family.token}
              familyName={family.name}
            members={members.filter((member) => !member.managedById)}
            />
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-ink/40">
            Ce lien est personnel : toute personne qui l’a peut rejoindre le
            cercle. Garde-le dans la conversation familiale, pas sur les réseaux.
          </p>
        </main>
      </div>
    );
  }

  const purchases = await getPurchasesByViewer(family.id, session.member.id);
  const managesMember = (member: MemberCard) =>
    member.managedById === session.member.id;
  const totalIdeas = members.reduce((sum, member) => sum + member.ideaCount, 0);
  const totalOffers = members.reduce(
    (sum, member) =>
      member.id === session.member.id ? sum : sum + member.reservedCount,
    0,
  );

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

        <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-5">
          <section className={`${cardClass} relative overflow-hidden p-5 sm:p-7`}>
            <div className="paper-texture pointer-events-none absolute inset-0 opacity-80" />
            <div className="relative grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terra">
                  Cercle cadeaux
                </p>
                <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-forest-dark sm:text-4xl">
                  {family.name}
                </h1>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink/60">
                  Bonjour {session.member.name} 👋 Tu es connecté·e pour ce
                  cercle. Choisis une page ci-dessous : la tienne pour déposer
                  tes idées, celles des autres pour réserver discrètement.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className={chipClass}>
                    <strong className="font-semibold text-forest">
                      {members.length}
                    </strong>{" "}
                    membres
                  </span>
                  <span className={chipClass}>
                    <strong className="font-semibold text-forest">
                      {totalIdeas}
                    </strong>{" "}
                    idées déposées
                  </span>
                  <span className={chipClass}>
                    <strong className="font-semibold text-forest">
                      {totalOffers}
                    </strong>{" "}
                    cadeaux déjà pris
                  </span>
                </div>
              </div>
              <ShareBox token={family.token} familyName={family.name} />
            </div>
          </section>

          <section className="mt-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-forest-dark">
                  Le cercle
                </h2>
                <p className="mt-1 text-xs text-ink/50">
                  Une page par personne. Les réservations restent invisibles
                  pour la personne concernée.
                </p>
              </div>
              <span className={chipClass}>{plural(members.length, "membre", "membres")}</span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => {
                const isViewer = member.id === session.member.id;
                const isManaged = managesMember(member);
                const isOwnPage = isViewer || isManaged;
                return (
                  <div key={member.id} className="space-y-2">
                    <Link
                      href={`/f/${family.token}/m/${member.id}`}
                      className={`group relative flex flex-col rounded-3xl border p-5 transition hover:-translate-y-0.5 hover:border-forest/35 hover:shadow-[0_18px_40px_-24px_rgba(28,42,35,0.35)] ${
                        isViewer
                          ? "border-forest/25 bg-sage/45"
                          : "border-line/80 bg-paper card-shadow"
                      }`}
                    >
                    <div className="flex items-start justify-between gap-3">
                      <Avatar
                        memberId={member.id}
                        name={member.name}
                        hasAvatar={member.hasAvatar}
                        size="lg"
                      />
                      <div className="flex flex-col items-end gap-1">
                        {member.viewerReservedCount > 0 ? (
                          <span
                            title="Tu as réservé une idée pour cette personne"
                            aria-label="Tu as réservé une idée pour cette personne"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sage text-forest"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            >
                              <path d="m5 12 4 4L19 6" />
                            </svg>
                          </span>
                        ) : null}
                        {isViewer ? (
                          <span className="rounded-full bg-forest px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-cream">
                            Toi
                          </span>
                        ) : null}
                        {isManaged ? (
                          <span className="rounded-full bg-gold/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-forest-dark">
                            {member.managedRelation ?? "Proche"}
                          </span>
                        ) : null}
                        {member.isOrganizer ? (
                          <span className="rounded-full border border-line bg-cream px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/50">
                            Organisateur
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-semibold text-forest-dark">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-[11px] font-medium text-ink/45">
                      {member.ideaCount > 0
                        ? `${plural(member.ideaCount, "idée", "idées")}${
                            isOwnPage
                              ? ""
                              : ` · ${member.reservedCount} déjà offerte${
                                  member.reservedCount > 1 ? "s" : ""
                                }`
                          }`
                        : isOwnPage
                          ? "Aucune idée pour l’instant"
                          : "Pas encore d’idée"}
                    </p>
                    {member.unreadMessages + member.unreadSuggestions > 0 ? (
                      <p className="mt-2 flex flex-wrap gap-2 text-[10px] font-semibold text-terra">
                        {member.unreadMessages > 0 ? <span>{member.unreadMessages} message{member.unreadMessages > 1 ? "s" : ""} non lu{member.unreadMessages > 1 ? "s" : ""}</span> : null}
                        {member.unreadSuggestions > 0 ? <span>{member.unreadSuggestions} suggestion{member.unreadSuggestions > 1 ? "s" : ""} non lue{member.unreadSuggestions > 1 ? "s" : ""}</span> : null}
                      </p>
                    ) : null}

                    <span className="mt-4 flex items-center justify-between border-t border-line/60 pt-3 text-[11px] font-semibold text-forest">
                      {isViewer
                        ? "Gérer mes idées"
                        : isManaged
                          ? "Gérer ses idées"
                          : "Voir ses idées"}
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 transition group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                    </Link>
                    {isManaged ? (
                      <EditManagedRelationForm
                        memberId={member.id}
                        name={member.name}
                        relation={member.managedRelation ?? "Proche"}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {members.length < 2 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-line bg-paper/70 px-5 py-4 text-sm text-ink/55">
                <strong className="font-semibold text-forest-dark">
                  Le cercle est encore bien silencieux.
                </strong>{" "}
                Envoie le lien secret ci-dessus à la famille : chacun pourra
                choisir son prénom puis déposer ses idées.
              </div>
            ) : null}

            <div className="mt-6 max-w-xl">
              <AddChildForm familyToken={family.token} />
            </div>
          </section>

          {purchases.length > 0 ? (
            <section className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-forest-dark">
                    Ta hotte 🧺
                  </h2>
                  <p className="mt-1 text-xs text-ink/50">
                    Ce que tu as déjà prévu d’offrir. Visible par toi
                    uniquement.
                  </p>
                </div>
                <span className={chipClass}>
                  {plural(purchases.length, "cadeau", "cadeaux")}
                </span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {purchases.map((purchase) => (
                  <li key={purchase.id}>
                    <Link
                      href={`/f/${family.token}/m/${purchase.memberId}`}
                      className="flex items-center gap-3 rounded-2xl border border-line/80 bg-paper px-4 py-3 transition hover:border-forest/30"
                    >
                      <Avatar
                        memberId={purchase.memberId}
                        name={purchase.memberName}
                        hasAvatar={purchase.memberHasAvatar}
                        size="sm"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {purchase.title}
                        </span>
                        <span className="text-[11px] text-ink/45">
                          pour {purchase.memberName}
                          {hostOf(purchase.url) ? ` · ${hostOf(purchase.url)}` : ""}
                        </span>
                      </span>
                      <span className="inline-flex h-7 items-center rounded-full bg-sage px-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-forest">
                        réservé
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}
