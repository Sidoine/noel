"use client";

import { useActionState } from "react";
import { updateManagedRelationAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonGhost, inputClass, labelClass } from "@/components/ui";

export function EditManagedRelationForm({
  memberId,
  name,
  relation,
}: {
  memberId: string;
  name: string;
  relation: string;
}) {
  const [state, formAction] = useActionState(
    updateManagedRelationAction,
    initialFormState,
  );

  return (
    <details className="group rounded-2xl border border-line/70 bg-paper/80 px-3 py-2">
      <summary className="cursor-pointer list-none text-[11px] font-semibold text-forest underline decoration-forest/25 underline-offset-4 [&::-webkit-details-marker]:hidden">
        Modifier le lien de parenté
      </summary>
      <form action={formAction} className="mt-3 space-y-2">
        <input type="hidden" name="memberId" value={memberId} />
        <label className={labelClass} htmlFor={`relation-${memberId}`}>
          Lien avec {name}
        </label>
        <input
          id={`relation-${memberId}`}
          name="relation"
          defaultValue={relation}
          className={inputClass}
          maxLength={40}
          required
        />
        {state.error ? (
          <p className="text-[11px] font-medium text-terra">{state.error}</p>
        ) : null}
        {state.ok ? (
          <p className="text-[11px] font-medium text-forest">Lien mis à jour ✓</p>
        ) : null}
        <SubmitButton className={`${buttonGhost} w-full text-xs`}>
          Enregistrer
        </SubmitButton>
      </form>
    </details>
  );
}
