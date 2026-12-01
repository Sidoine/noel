"use client";

import { useActionState } from "react";
import { editIdeaAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import type { IdeaView } from "@/lib/data";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";

export function EditIdeaForm({ idea }: { idea: IdeaView }) {
  const [state, formAction] = useActionState(editIdeaAction, initialFormState);
  const titleId = `edit-idea-title-${idea.id}`;
  const urlId = `edit-idea-url-${idea.id}`;
  const priceId = `edit-idea-price-${idea.id}`;
  const noteId = `edit-idea-note-${idea.id}`;

  return (
    <details className="mt-3 border-t border-line/60 pt-2.5">
      <summary className="cursor-pointer text-[11px] font-semibold text-forest underline decoration-forest/25 underline-offset-2 hover:decoration-forest">
        Modifier cette idée
      </summary>
      <form action={formAction} className="mt-3 space-y-3">
        <input type="hidden" name="ideaId" value={idea.id} />

        <div>
          <label className={labelClass} htmlFor={titleId}>
            L’idée
          </label>
          <input
            id={titleId}
            name="title"
            className={inputClass}
            defaultValue={idea.title}
            maxLength={140}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr]">
          <div>
            <label className={labelClass} htmlFor={urlId}>
              Lien (boutique, marque…)
            </label>
            <input
              id={urlId}
              name="url"
              className={inputClass}
              defaultValue={idea.url ?? ""}
              placeholder="https://…"
              inputMode="url"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor={priceId}>
              Budget indicatif
            </label>
            <input
              id={priceId}
              name="price"
              className={inputClass}
              defaultValue={idea.price ?? ""}
              placeholder="≈ 35 €"
              maxLength={24}
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor={noteId}>
            Précisions
          </label>
          <textarea
            id={noteId}
            name="note"
            rows={2}
            maxLength={600}
            defaultValue={idea.note ?? ""}
            className={`${inputClass} resize-none`}
            placeholder="Taille, couleur, référence…"
          />
        </div>

        {state.error ? (
          <p className="rounded-xl bg-terra/10 px-3 py-2 text-xs font-medium text-terra">
            {state.error}
          </p>
        ) : null}
        {state.ok ? (
          <p className="rounded-xl bg-sage/50 px-3 py-2 text-xs font-medium text-forest">
            Modifications enregistrées ✓
          </p>
        ) : null}

        <SubmitButton className={`${buttonPrimary} w-full`}>
          Enregistrer les modifications
        </SubmitButton>
      </form>
    </details>
  );
}
