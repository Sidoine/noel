"use client";

import { useActionState, useEffect, useRef } from "react";
import { createChildAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { AvatarPicker } from "@/components/AvatarPicker";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";

export function AddChildForm({ familyToken }: { familyToken: string }) {
  const [state, formAction] = useActionState(
    createChildAction,
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok, state.stamp]);

  return (
    <section className="rounded-3xl border border-forest/15 bg-sage/35 p-5">
      <h2 className="font-display text-lg font-semibold text-forest-dark">
        Ajouter une page pour un proche
      </h2>
      <p className="mt-0.5 text-[11px] text-ink/50">
        Cette personne n’a pas de connexion : tu gères ses idées à sa place, et tu
        ne vois pas ce qui a déjà été réservé.
      </p>

      <form ref={formRef} action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="familyToken" value={familyToken} />
        <div>
          <label className={labelClass} htmlFor="child-name">
            Son prénom
          </label>
          <input
            id="child-name"
            name="name"
            className={inputClass}
            placeholder="Léa"
            maxLength={40}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="managed-relation">Votre lien</label>
          <input id="managed-relation" name="relation" className={inputClass} placeholder="Beau-père, grand-mère…" maxLength={40} required />
        </div>
        <AvatarPicker initialName="?" title="Son portrait" />
        {state.error ? (
          <p className="rounded-xl bg-terra/10 px-3 py-2 text-xs font-medium text-terra">
            {state.error}
          </p>
        ) : null}
        {state.ok ? (
          <p className="rounded-xl bg-paper px-3 py-2 text-xs font-medium text-forest">
            Page créée ✓
          </p>
        ) : null}
        <SubmitButton className={`${buttonPrimary} w-full`}>
          Créer la page
        </SubmitButton>
      </form>
    </section>
  );
}
