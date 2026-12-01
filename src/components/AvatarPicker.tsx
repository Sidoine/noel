"use client";

import { useRef, useState } from "react";
import { initials, tintFor } from "@/lib/format";

export async function fileToSquareDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 360;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const width = bitmap.width * scale;
  const height = bitmap.height * scale;
  ctx.fillStyle = "#F6F1E6";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.82);
}

type Props = {
  name?: string;
  initialUrl?: string | null;
  initialName?: string;
  removeFieldName?: string;
  title?: string;
  compact?: boolean;
};

export function AvatarPicker({
  name = "avatar",
  initialUrl = null,
  initialName = "?",
  removeFieldName,
  title = "Ta photo",
  compact = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const shown = preview ?? (removed ? null : initialUrl);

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
      setRemoved(false);
    } catch {
      setError("Impossible de lire cette image. Essaie une autre photo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "flex items-center gap-3" : "flex flex-col gap-3"}>
      <input type="hidden" name={name} value={preview ?? ""} />
      {removeFieldName && removed ? (
        <input type="hidden" name={removeFieldName} value="1" />
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`group relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-inset ring-black/5 transition hover:ring-forest/40 ${
            compact ? "h-14 w-14" : "h-16 w-16"
          } ${shown ? "bg-sage" : tintFor(initialName)}`}
          aria-label="Choisir une photo"
        >
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-lg font-semibold">{initials(initialName)}</span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-forest-dark/55 text-[10px] font-semibold uppercase tracking-wider text-cream opacity-0 transition group-hover:opacity-100">
            {busy ? "…" : "Photo"}
          </span>
        </button>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink/70">{title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-xs font-semibold text-forest underline decoration-forest/30 underline-offset-2 hover:decoration-forest"
            >
              {shown ? "Changer" : "Ajouter un portrait"}
            </button>
            {shown ? (
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setRemoved(true);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="text-xs font-medium text-ink/40 hover:text-terra"
              >
                Retirer
              </button>
            ) : null}
          </div>
          {!compact ? (
            <p className="mt-1 text-[11px] text-ink/40">
              Optionnel · recadré automatiquement
            </p>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />

      {error ? <p className="text-xs font-medium text-terra">{error}</p> : null}
    </div>
  );
}
