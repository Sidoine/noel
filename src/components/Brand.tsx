import Link from "next/link";

export function GiftMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 11.5h17V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-8.5Z" />
      <path d="M2.5 7.5h19v4h-19z" />
      <path d="M12 7.5V21" />
      <path d="M12 7.5S10.8 3.5 8.4 3.5a2.2 2.2 0 0 0 0 4h3.6Z" />
      <path d="M12 7.5s1.2-4 3.6-4a2.2 2.2 0 0 1 0 4H12Z" />
    </svg>
  );
}

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-gold transition group-hover:bg-forest-dark">
        <GiftMark className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-2xl font-semibold tracking-tight text-forest-dark">
          Cadeaux de Noël
        </span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-ink/40">
          cadeaux de famille
        </span>
      </span>
    </Link>
  );
}
