"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { createFamilyAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { AvatarPicker } from "@/components/AvatarPicker";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";

export function CreateFamilyForm() {
  const [state, formAction] = useActionState(
    createFamilyAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="familyName">
            Le nom de votre famille
          </label>
          <input
            id="familyName"
            name="familyName"
            className={inputClass}
            placeholder="La famille Martin"
            maxLength={48}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="memberName">
            Ton prénom
          </label>
          <input
            id="memberName"
            name="memberName"
            className={inputClass}
            placeholder="Camille"
            maxLength={40}
            required
          />
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-line bg-cream/60 p-3">
        <AvatarPicker initialName="Camille" title="Ton portrait (optionnel)" />
      </div>

      {state.error ? (
        <p className="rounded-xl bg-terra/10 px-3 py-2 text-xs font-medium text-terra">
          {state.error}
        </p>
      ) : null}

      <SubmitButton className={`${buttonPrimary} w-full py-3`}>
        Créer notre cercle de cadeaux
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </SubmitButton>

      <p className="text-center text-[11px] leading-relaxed text-ink/45">
        Aucune inscription, aucun mot de passe. Tu recevras un lien secret à
        partager avec les autres membres.
      </p>
    </form>
  );
}

export function OpenLinkForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = value.trim();
    const fromUrl = raw.match(/\/f\/([a-zA-Z0-9]+)/);
    const token = (fromUrl ? fromUrl[1] : raw).replace(/[^a-zA-Z0-9]/g, "");
    if (token.length < 6) {
      setError("Le lien semble incomplet.");
      return;
    }
    setError(null);
    router.push(`/f/${token}`);
  }

  return (
    <form onSubmit={submit} className={compact ? "" : "mt-2"}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={inputClass}
          placeholder="Colle ton lien secret ou son code"
          aria-label="Lien secret de la famille"
        />
        <button type="submit" className={buttonPrimary}>
          Ouvrir
        </button>
      </div>
      {error ? (
        <p className="mt-2 text-xs font-medium text-terra">{error}</p>
      ) : null}
    </form>
  );
}
