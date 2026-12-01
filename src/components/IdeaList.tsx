import {
  deleteIdeaAction,
  saveIdeaNoteAction,
  toggleBoughtAction,
  toggleReservationAction,
} from "@/lib/actions";
import type { IdeaView } from "@/lib/data";
import { hostOf, plural } from "@/lib/format";
import { EditIdeaForm } from "@/components/EditIdeaForm";
import { buttonTerra, inputClass } from "@/components/ui";

export function IdeaList({
  ideas,
  isOwner,
  canManage,
  ownerName,
}: {
  ideas: IdeaView[];
  /** The viewer owns this page: reservations stay hidden from them. */
  isOwner: boolean;
  /** The viewer can add and remove ideas (the owner or their parent). */
  canManage: boolean;
  ownerName: string;
}) {
  if (ideas.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-8 text-center">
        <span className="text-2xl">{canManage ? "🌱" : "🕊️"}</span>
        <p className="mt-2 text-sm font-semibold text-forest-dark">
          {canManage
            ? "La liste est encore vide"
            : `${ownerName} n’a pas encore déposé d’idée`}
        </p>
        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-ink/50">
          {canManage
            ? "Ajoute une première envie ci-dessus : un lien, une description, et la famille saura quoi offrir."
            : "Le formulaire d’ajout n’est visible que par la personne concernée. Reviens voir un peu plus tard."}
        </p>
      </div>
    );
  }

  const availableCount = ideas.filter((idea) => !idea.reservedByName && !idea.purchasedByViewer).length;
  const reservedCount = ideas.filter(
    (idea) => idea.reservedByName || idea.purchasedByViewer,
  ).length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-ink/45">
        <span>{plural(ideas.length, "idée", "idées")}</span>
        {!isOwner ? (
          <>
            <span className="text-line">•</span>
            <span>{availableCount} libre{availableCount > 1 ? "s" : ""}</span>
            <span className="text-line">•</span>
            <span>{reservedCount} déjà prise{reservedCount > 1 ? "s" : ""}</span>
          </>
        ) : null}
      </div>

      <ul className="space-y-3">
        {ideas.map((idea, index) => {
          const reservedByViewer = idea.purchasedByViewer;
          const reservedByOther = Boolean(idea.reservedByName) && !reservedByViewer;
          const canEditIdea = canManage || idea.addedByViewer;
          const host = hostOf(idea.url);

          return (
            <li
              key={idea.id}
              className={`relative rounded-2xl border bg-paper p-4 transition ${
                reservedByOther
                  ? "border-line/70 bg-paper/70"
                  : reservedByViewer
                    ? "border-forest/25 bg-sage/25"
                    : "border-line/80"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream text-[10px] font-bold text-ink/40">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h3
                    className={`text-sm font-semibold ${
                      reservedByOther ? "text-ink/55" : "text-ink"
                    }`}
                  >
                    {idea.title}
                  </h3>
                  {idea.addedByViewer ? (
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-terra">
                      {idea.addedOnlyForAdder
                        ? "Idée secrète · visible seulement par toi"
                        : `Idée secrète · cachée à ${ownerName}`}
                    </p>
                  ) : idea.addedByName ? (
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-terra">
                      Ajoutée par {idea.addedByName} · cachée à {ownerName}
                    </p>
                  ) : null}
                  {idea.note ? (
                    <p className="prose-text mt-1 text-xs leading-relaxed text-ink/55">
                      {idea.note}
                    </p>
                  ) : null}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {idea.url ? (
                      <a
                        href={idea.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-cream px-2.5 py-1 text-[11px] font-medium text-forest transition hover:border-forest/40 hover:bg-sage/50"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10" />
                        </svg>
                        <span className="truncate">{host ?? "Voir le lien"}</span>
                      </a>
                    ) : null}
                    {idea.price ? (
                      <span className="inline-flex items-center rounded-full bg-[#F6EBCF] px-2.5 py-1 text-[11px] font-semibold text-[#7C5A1B]">
                        {idea.price}
                      </span>
                    ) : null}
                  </div>
                </div>

                {canEditIdea ? (
                  <form action={deleteIdeaAction} className="shrink-0">
                    <input type="hidden" name="ideaId" value={idea.id} />
                    <button
                      type="submit"
                      title="Retirer cette idée"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/30 transition hover:bg-terra/10 hover:text-terra"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5" />
                      </svg>
                    </button>
                  </form>
                ) : null}
              </div>

              {canEditIdea ? <EditIdeaForm idea={idea} /> : null}

              {!isOwner ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3">
                  {reservedByViewer ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-forest text-[9px] text-cream">
                          ✓
                        </span>
                        C’est toi qui l’offres
                        {idea.bought ? " · acheté" : ""}
                      </span>
                      <div className="flex items-center gap-3">
                        <form action={toggleBoughtAction}>
                          <input type="hidden" name="ideaId" value={idea.id} />
                          <button
                            type="submit"
                            className="text-[11px] font-semibold text-forest underline decoration-forest/30 underline-offset-2 hover:text-forest-dark"
                          >
                            {idea.bought ? "Annuler l’achat" : "Marquer comme acheté"}
                          </button>
                        </form>
                        <form action={toggleReservationAction}>
                          <input type="hidden" name="ideaId" value={idea.id} />
                          <button
                            type="submit"
                            className="text-[11px] font-medium text-ink/40 underline decoration-ink/20 underline-offset-2 hover:text-terra"
                          >
                            Annuler
                          </button>
                        </form>
                      </div>
                    </>
                  ) : reservedByOther ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-terra/10 px-2.5 py-1 text-[11px] font-semibold text-terra">
                      🎁 Réservé par {idea.reservedByName}
                      {idea.bought ? " · acheté" : ""}
                    </span>
                  ) : (
                    <>
                      <span className="text-[11px] text-ink/40">
                        Personne ne s’en occupe encore
                      </span>
                      <form action={toggleReservationAction}>
                        <input type="hidden" name="ideaId" value={idea.id} />
                        <button
                          type="submit"
                          className={`${buttonTerra} px-3.5 py-1.5 text-[11px]`}
                        >
                          Je m’en occupe
                        </button>
                      </form>
                    </>
                  )}
                </div>
              ) : (
                <p className="mt-2 border-t border-line/60 pt-2 text-[10px] text-ink/35">
                  Les réservations des autres membres ne sont pas affichées ici.
                </p>
              )}

              <details className="group mt-3 border-t border-line/60 pt-2.5">
                <summary className="cursor-pointer text-[11px] font-medium text-ink/45 hover:text-forest">
                  {idea.myNote ? "Ma note privée" : "Ajouter une note privée"}
                </summary>
                <form action={saveIdeaNoteAction} className="mt-2 space-y-2">
                  <input type="hidden" name="ideaId" value={idea.id} />
                  <textarea
                    name="body"
                    rows={2}
                    maxLength={600}
                    defaultValue={idea.myNote ?? ""}
                    placeholder="Ta note, visible seulement par toi"
                    className={inputClass}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-ink/35">Visible seulement par toi</span>
                    <button type="submit" className={`${buttonTerra} px-3.5 py-1.5 text-[11px]`}>
                      Enregistrer
                    </button>
                  </div>
                </form>
              </details>
            </li>
          );
        })}
      </ul>

      {!isOwner ? (
        <p className="mt-3 text-[11px] leading-relaxed text-ink/40">
          Un cadeau réservé reste visible par tous sauf par {ownerName}, qui ne
          verra jamais qui lui offre quoi.{" "}
          <span className="text-ink/55">
            Astuce : annule ta réservation si tu changes d’avis.
          </span>
        </p>
      ) : null}
    </div>
  );
}
