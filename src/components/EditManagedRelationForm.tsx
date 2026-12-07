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
    <details className="group relative">
      <summary title="Cliquer pour modifier le lien de parenté" className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full bg-gold/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-forest-dark transition hover:bg-gold/40 [&::-webkit-details-marker]:hidden">
        {relation || "Ajouter le lien"}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 opacity-60" aria-hidden="true">
          <path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z" />
        </svg>
      </summary>
      <form action={formAction} className="absolute left-0 top-full z-30 mt-2 w-64 space-y-2 rounded-2xl border border-line bg-paper p-3 card-shadow">
        <input type="hidden" name="memberId" value={memberId} />
        <label className={labelClass} htmlFor={`relation-${memberId}`}>
          Lien de parenté avec {name}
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
