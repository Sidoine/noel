import { initials, tintFor } from "@/lib/format";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-[11px]",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
  hero: "h-28 w-28 text-3xl",
} as const;

export type AvatarSize = keyof typeof SIZES;

type AvatarProps = {
  memberId: string;
  name: string;
  hasAvatar: boolean;
  size?: AvatarSize;
  className?: string;
};

export function Avatar({
  memberId,
  name,
  hasAvatar,
  size = "md",
  className = "",
}: AvatarProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ring-1 ring-inset ring-black/5 ${SIZES[size]} ${hasAvatar ? "bg-sage" : tintFor(name)} ${className}`}
      aria-hidden={hasAvatar ? undefined : true}
    >
      {hasAvatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/avatars/${memberId}`}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}

export function AvatarStack({
  people,
  max = 5,
}: {
  people: { id: string; name: string; hasAvatar: boolean }[];
  max?: number;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex items-center">
      {shown.map((person, index) => (
        <Avatar
          key={person.id}
          memberId={person.id}
          name={person.name}
          hasAvatar={person.hasAvatar}
          size="sm"
          className={`ring-2 ring-paper ${index > 0 ? "-ml-2.5" : ""}`}
        />
      ))}
      {rest > 0 && (
        <span className="-ml-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-[11px] font-semibold text-cream ring-2 ring-paper">
          +{rest}
        </span>
      )}
    </div>
  );
}
