import { leaveFamilyAction } from "@/lib/actions";
import { Brand } from "@/components/Brand";
import { ProfilePanel } from "@/components/ProfilePanel";
import { buttonGhost } from "@/components/ui";

export function FamilyHeader({
  familyToken,
  familyName,
  member,
}: {
  familyToken: string;
  familyName: string;
  member: { id: string; name: string; hasAvatar: boolean };
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Brand href={`/f/${familyToken}`} />
          <span className="hidden h-8 w-px bg-line sm:block" />
          <span className="hidden max-w-[220px] truncate text-xs font-medium text-ink/50 sm:block">
            {familyName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ProfilePanel
            memberId={member.id}
            name={member.name}
            hasAvatar={member.hasAvatar}
          />
          <form action={leaveFamilyAction}>
            <input type="hidden" name="familyToken" value={familyToken} />
            <button
              type="submit"
              className={`${buttonGhost} px-3 py-2 text-xs`}
              title="Choisir une autre personne"
            >
              <span className="hidden sm:inline">Changer de personne</span>
              <span className="sm:hidden">Changer</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
