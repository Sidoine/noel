"use client";

import { useActionState, useState } from "react";
import { updateManagedMemberNameAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonGhost, inputClass } from "@/components/ui";

export function EditableManagedName({
  memberId,
  name,
  canEdit,
}: {
  memberId: string;
  name: string;
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction] = useActionState(
    updateManagedMemberNameAction,
    initialFormState,
  );

  if (!canEdit) {
    return (
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-forest-dark sm:text-4xl">
        {name}
      </h1>
    );
  }

  if (editing) {
    if (state.ok) {
      return (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium text-forest">Nom mis à jour ✓</span>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs font-semibold text-forest underline underline-offset-4"
          >
            Terminé
          </button>
        </div>
      );
    }

    return (
      <div className="mt-2 max-w-md">
        <form action={formAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="memberId" value={memberId} />
          <label className="sr-only" htmlFor={`managed-name-${memberId}`}>
            Prénom de la personne
          </label>
          <input
            autoFocus
            id={`managed-name-${memberId}`}
            name="name"
            defaultValue={name}
            className={`${inputClass} min-w-0 flex-1 font-display text-xl font-semibold`}
            maxLength={40}
            required
          />
          <SubmitButton className={`${buttonGhost} text-xs`}>
            Enregistrer
          </SubmitButton>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="px-2 py-2 text-xs font-medium text-ink/50 hover:text-forest"
          >
            Annuler
          </button>
        </form>
        {state.error ? (
          <p className="mt-1 text-[11px] font-medium text-terra">{state.error}</p>
        ) : null}
      </div>
    );
  }

  return (
    <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-forest-dark sm:text-4xl">
      <button
        type="button"
        onClick={() => setEditing(true)}
        title="Cliquer pour modifier le nom"
        className="text-left decoration-forest/25 decoration-dashed underline underline-offset-4 transition hover:decoration-forest"
      >
        {name}
      </button>
    </h1>
  );
}
