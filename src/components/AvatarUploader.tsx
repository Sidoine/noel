"use client";

import { useActionState, useRef, useState } from "react";
import { updateMemberAvatarAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { initials, tintFor } from "@/lib/format";
import { fileToSquareDataUrl } from "@/components/AvatarPicker";

export function AvatarUploader({
  memberId,
  name,
  hasAvatar,
}: {
  memberId: string;
  name: string;
  hasAvatar: boolean;
}) {
  const [state, formAction] = useActionState(
    updateMemberAvatarAction,
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shown = preview ?? (hasAvatar ? `/api/avatars/${memberId}` : null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Choisis un fichier image (JPG, PNG…).");
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await fileToSquareDataUrl(file);
      setPreview(dataUrl);
      if (avatarRef.current) avatarRef.current.value = dataUrl;
      formRef.current?.requestSubmit();
    } catch {
      setError("Impossible de lire cette image. Essaie une autre photo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <form ref={formRef} action={formAction} className="relative shrink-0">
      <input type="hidden" name="memberId" value={memberId} />
      <input ref={avatarRef} type="hidden" name="avatar" defaultValue="" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        title="Changer le portrait"
        aria-label={`Changer le portrait de ${name}`}
        className={`group relative inline-flex h-28 w-28 items-center justify-center overflow-hidden rounded-full text-3xl font-semibold ring-4 ring-inset ring-paper transition hover:ring-forest/30 ${
          shown ? "bg-sage" : tintFor(name)
        }`}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="h-full w-full object-cover" />
        ) : (
          initials(name)
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-forest-dark/55 text-[10px] font-semibold uppercase tracking-wider text-cream opacity-0 transition group-hover:opacity-100">
          {busy ? "…" : "Photo"}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      {error || state.error ? (
        <p className="absolute left-0 top-full mt-2 w-56 rounded-lg bg-terra/10 px-2.5 py-1.5 text-[11px] font-medium text-terra">
          {error ?? state.error}
        </p>
      ) : null}
    </form>
  );
}
