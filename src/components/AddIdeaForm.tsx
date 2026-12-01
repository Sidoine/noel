"use client";

import { useActionState, useEffect, useRef } from "react";
import { addIdeaAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";

export function AddIdeaForm({
  familyToken,
  memberId,
  secret = false,
  ownerName,
}: {
  familyToken: string;
  memberId: string;
  /** The viewer is not allowed to manage this page: the idea is hidden from its owner. */
  secret?: boolean;
  ownerName?: string;
}) {
  const [state, formAction] = useActionState(addIdeaAction, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok, state.stamp]);

  return (
    <section className="rounded-3xl border border-forest/15 bg-sage/35 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-forest-dark">
            {secret ? "Ajouter une idée secrète" : "Ajouter une idée cadeau"}
          </h2>
          <p className="mt-0.5 text-[11px] text-ink/50">
            {secret
              ? `Une idée pour ${ownerName ?? "cette personne"}, qu’elle ne verra jamais.`
              : "Un lien suffit. Ajoute un détail pour aider les autres à choisir."}
          </p>
        </div>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream">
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
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </div>

      <form ref={formRef} action={formAction} className="mt-4 space-y-3">
        <input type="hidden" name="familyToken" value={familyToken} />
        <input type="hidden" name="memberId" value={memberId} />

        <div>
          <label className={labelClass} htmlFor="idea-title">
            L’idée
          </label>
          <input
            id="idea-title"
            name="title"
            className={inputClass}
            placeholder="Une écharpe en laine verte"
            maxLength={140}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
          <div>
            <label className={labelClass} htmlFor="idea-url">
              Lien (boutique, marque…)
            </label>
            <input
              id="idea-url"
              name="url"
              className={inputClass}
              placeholder="https://…"
              inputMode="url"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="idea-price">
              Budget indicatif
            </label>
            <input
              id="idea-price"
              name="price"
              className={inputClass}
              placeholder="≈ 35 €"
              maxLength={24}
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="idea-note">
            Précisions (taille, couleur, référence…)
          </label>
          <textarea
            id="idea-note"
            name="note"
            rows={2}
            maxLength={600}
            className={`${inputClass} resize-none`}
            placeholder="Taille M, de préférence dans les tons naturels."
          />
        </div>

        {secret ? (
          <div>
            <label className={labelClass} htmlFor="idea-visibility">
              Qui peut voir cette idée ?
            </label>
            <select
              id="idea-visibility"
              name="visibility"
              defaultValue="everyone_but_owner"
              className={inputClass}
            >
              <option value="everyone_but_owner">
                Tous les membres sauf {ownerName ?? "la personne concernée"}
              </option>
              <option value="adder_only">Seulement moi</option>
            </select>
          </div>
        ) : null}

        {state.error ? (
          <p className="rounded-xl bg-terra/10 px-3 py-2 text-xs font-medium text-terra">
            {state.error}
          </p>
        ) : null}
        {state.ok ? (
          <p className="rounded-xl bg-paper px-3 py-2 text-xs font-medium text-forest">
            {secret ? "Idée secrète ajoutée ✓" : "Idée ajoutée à ta liste ✓"}
          </p>
        ) : null}

        <SubmitButton className={`${buttonPrimary} w-full`}>
          {secret ? "Ajouter l’idée secrète" : "Ajouter à ma liste"}
        </SubmitButton>
      </form>
    </section>
  );
}
