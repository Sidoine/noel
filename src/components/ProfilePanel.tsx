"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { Avatar } from "@/components/Avatar";
import { AvatarPicker } from "@/components/AvatarPicker";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass, labelClass } from "@/components/ui";

export function ProfilePanel({
  memberId,
  name,
  hasAvatar,
}: {
  memberId: string;
  name: string;
  hasAvatar: boolean;
}) {
  const [state, formAction] = useActionState(
    updateProfileAction,
    initialFormState,
  );

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-3 transition hover:border-forest/30 [&::-webkit-details-marker]:hidden">
        <Avatar
          memberId={memberId}
          name={name}
          hasAvatar={hasAvatar}
          size="sm"
        />
        <span className="max-w-[110px] truncate text-xs font-semibold text-ink/75">
          {name}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5 text-ink/35 transition group-open:rotate-180"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>

      <div className="absolute right-0 z-40 mt-2 w-[290px] rounded-2xl border border-line bg-paper p-4 card-shadow">
        <form action={formAction} className="space-y-3">
          <div>
            <label className={labelClass} htmlFor="profile-name">
              Prénom affiché
            </label>
            <input
              id="profile-name"
              name="name"
              defaultValue={name}
              className={inputClass}
              maxLength={40}
              required
            />
          </div>
          <AvatarPicker
            initialUrl={hasAvatar ? `/api/avatars/${memberId}` : null}
            initialName={name}
            title="Ton portrait"
            removeFieldName="removeAvatar"
          />
          {state.error ? (
            <p className="rounded-lg bg-terra/10 px-2.5 py-1.5 text-[11px] font-medium text-terra">
              {state.error}
            </p>
          ) : null}
          {state.ok ? (
            <p className="rounded-lg bg-sage px-2.5 py-1.5 text-[11px] font-medium text-forest">
              Profil mis à jour ✓
            </p>
          ) : null}
          <SubmitButton className={`${buttonPrimary} w-full`}>
            Enregistrer
          </SubmitButton>
        </form>
        <p className="mt-3 border-t border-line/70 pt-2 text-[10px] leading-relaxed text-ink/40">
          Astuce : les autres membres reconnaîtront ton portrait dans la liste.
        </p>
      </div>
    </details>
  );
}
