"use client";

import { useActionState, useState } from "react";
import { addMemberAction, signInAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { Avatar } from "@/components/Avatar";
import { AvatarPicker } from "@/components/AvatarPicker";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";
import { plural } from "@/lib/format";

type MemberOption = {
  id: string;
  name: string;
  hasAvatar: boolean;
  isOrganizer: boolean;
};

export function JoinPanel({
  familyToken,
  familyName,
  members,
}: {
  familyToken: string;
  familyName: string;
  members: MemberOption[];
}) {
  const [state, formAction] = useActionState(
    addMemberAction,
    initialFormState,
  );
  const [adding, setAdding] = useState(members.length === 0);
  const [name, setName] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-forest-dark">
            Qui es-tu ?
          </h2>
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink/40">
            {plural(members.length, "membre", "membres")}
          </span>
        </div>
        <p className="mt-1 text-xs text-ink/50">
          Choisis ton prénom : on ne demande aucun mot de passe.
        </p>

        <ul className="mt-4 space-y-2">
          {members.map((member) => (
            <li key={member.id}>
              <form action={signInAction}>
                <input type="hidden" name="familyToken" value={familyToken} />
                <input type="hidden" name="memberId" value={member.id} />
                <button
                  type="submit"
                  className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-paper px-3.5 py-3 text-left transition hover:border-forest/40 hover:bg-sage/40"
                >
                  <Avatar
                    memberId={member.id}
                    name={member.name}
                    hasAvatar={member.hasAvatar}
                    size="md"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {member.name}
                    </span>
                    <span className="text-[11px] text-ink/45">
                      {member.isOrganizer ? "Organisateur · " : ""}
                      C’est moi
                    </span>
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream text-forest transition group-hover:bg-forest group-hover:text-cream">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </button>
              </form>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setAdding((value) => !value)}
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
        >
          {adding ? "Masquer le formulaire" : "Je ne suis pas dans la liste →"}
        </button>
      </div>

      <div
        className={`rounded-3xl border bg-cream/70 p-5 transition ${
          adding ? "border-forest/20" : "border-dashed border-line"
        }`}
      >
        {adding ? (
          <form action={formAction} className="space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-forest-dark">
                Rejoindre {familyName}
              </h3>
              <p className="mt-1 text-xs text-ink/50">
                Ajoute ton prénom et, si tu veux, ton portrait.
              </p>
            </div>
            <input type="hidden" name="familyToken" value={familyToken} />
            <div>
              <label className={labelClass} htmlFor="join-name">
                Ton prénom
              </label>
              <input
                id="join-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="Tonton Marc"
                maxLength={40}
                required
              />
            </div>
            <AvatarPicker initialName={name || "?"} title="Ton portrait" />
            {state.error ? (
              <p className="rounded-xl bg-terra/10 px-3 py-2 text-xs font-medium text-terra">
                {state.error}
              </p>
            ) : null}
            <SubmitButton className={`${buttonPrimary} w-full`}>
              Me rejoindre et voir les listes
            </SubmitButton>
          </form>
        ) : (
          <div className="flex h-full flex-col items-start justify-center gap-3 py-4">
            <p className="text-sm font-semibold text-forest-dark">
              Tu n’apparais pas dans la liste ?
            </p>
            <p className="text-xs leading-relaxed text-ink/55">
              Ajoute-toi en quelques secondes : ton prénom suffit. Tu pourras
              aussi déposer tes propres idées cadeaux.
            </p>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className={buttonPrimary}
            >
              M’ajouter au cercle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
