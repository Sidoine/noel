import { deleteMessageAction } from "@/lib/actions";
import type { MessageView } from "@/lib/data";
import { formatDate, initials, tintFor } from "@/lib/format";
import { Avatar } from "@/components/Avatar";

export function MessageList({ messages }: { messages: MessageView[] }) {
  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-cream/50 px-4 py-6 text-center">
        <span className="text-xl">💬</span>
        <p className="mt-1.5 text-xs font-semibold text-forest-dark">
          Aucun message pour l’instant
        </p>
        <p className="mx-auto mt-1 max-w-[220px] text-[11px] leading-relaxed text-ink/45">
          Dis ce que tu as acheté, pose une question sur la taille, ou note une
          idée complémentaire.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {messages.map((message) => (
        <li
          key={message.id}
          className={`group flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 ${
            message.isViewer
              ? "border-forest/20 bg-sage/30"
              : "border-line/80 bg-paper"
          }`}
        >
          {message.authorHasAvatar ? (
            <Avatar
              memberId={message.authorId}
              name={message.authorName}
              hasAvatar
              size="sm"
            />
          ) : (
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${tintFor(message.authorName)}`}
              aria-hidden="true"
            >
              {initials(message.authorName)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-xs font-semibold text-ink">
                {message.isViewer ? "Toi" : message.authorName}
              </span>
              <span className="text-[10px] text-ink/35">
                {formatDate(message.createdAt)}
              </span>
            </div>
            <p className="prose-text mt-1 text-[13px] leading-relaxed text-ink/70">
              {message.body}
            </p>
          </div>
          {message.isViewer ? (
            <form action={deleteMessageAction} className="shrink-0">
              <input type="hidden" name="messageId" value={message.id} />
              <button
                type="submit"
                title="Supprimer mon message"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink/25 transition hover:bg-terra/10 hover:text-terra"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </form>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
