"use client";

import { useSyncExternalStore } from "react";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { buttonPrimary, labelClass } from "@/components/ui";

const subscribeToLocation = () => () => {};
const getLocationOrigin = () => window.location.origin;
const getServerOrigin = () => "";

export function ShareBox({
  token,
  familyName,
  compact = false,
}: {
  token: string;
  familyName: string;
  compact?: boolean;
}) {
  const origin = useSyncExternalStore(
    subscribeToLocation,
    getLocationOrigin,
    getServerOrigin,
  );

  const url = origin ? `${origin}/f/${token}` : `/f/${token}`;
  const message = encodeURIComponent(
    `Rejoins le cercle cadeaux de ${familyName} 🎁 ${url}`,
  );

  return (
    <div
      className={`rounded-2xl border border-line/80 bg-cream/60 p-3.5 ${compact ? "" : "sm:p-4"}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={labelClass}>Le lien secret à partager</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-forest">
          <span className="h-1.5 w-1.5 rounded-full bg-forest" /> privé
        </span>
      </div>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code className="min-w-0 flex-1 truncate rounded-xl border border-line bg-paper px-3 py-2.5 text-[11px] text-ink/60">
          {url}
        </code>
        <CopyLinkButton url={url} className={`${buttonPrimary} shrink-0`} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-ink/45">
        <a
          href={`https://wa.me/?text=${message}`}
          target="_blank"
          rel="noreferrer"
          className="transition hover:text-forest"
        >
          Partager sur WhatsApp ↗
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent(`Les cadeaux de ${familyName}`)}&body=${message}`}
          className="transition hover:text-forest"
        >
          Envoyer par e‑mail ↗
        </a>
        <span className="text-ink/35">
          Toute personne avec ce lien peut entrer.
        </span>
      </div>
    </div>
  );
}
