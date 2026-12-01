"use client";

import { useActionState, useEffect, useRef } from "react";
import { addMessageAction } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { Avatar } from "@/components/Avatar";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonPrimary, inputClass } from "@/components/ui";

export function MessageComposer({
  familyToken,
  aboutMemberId,
  ownerName,
  viewer,
}: {
  familyToken: string;
  aboutMemberId: string;
  ownerName: string;
  viewer: { id: string; name: string; hasAvatar: boolean };
}) {
  const [state, formAction] = useActionState(addMessageAction, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok, state.stamp]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-2xl border border-line/80 bg-paper p-3.5"
    >
      <input type="hidden" name="familyToken" value={familyToken} />
      <input type="hidden" name="aboutMemberId" value={aboutMemberId} />
      <div className="flex items-start gap-2.5">
        <Avatar
          memberId={viewer.id}
          name={viewer.name}
          hasAvatar={viewer.hasAvatar}
          size="sm"
          className="mt-0.5"
        />
        <textarea
          name="body"
          rows={2}
          maxLength={1200}
          required
          onKeyDown={(event) => {
            // Enter sends, Shift+Enter adds a line; ignore Enter used to confirm IME input.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            formRef.current?.requestSubmit();
          }}
          className={`${inputClass} resize-none text-[13px]`}
          placeholder={`Un mot pour la famille à propos des cadeaux de ${ownerName}…`}
        />
      </div>
      {state.error ? (
        <p className="mt-2 rounded-lg bg-terra/10 px-2.5 py-1.5 text-[11px] font-medium text-terra">
          {state.error}
        </p>
      ) : null}
      <div className="mt-2.5 flex items-center justify-between gap-2 pl-11">
        <span className="text-[10px] text-ink/35">
          Visible par tous, sauf {ownerName}.
        </span>
        <SubmitButton className={`${buttonPrimary} px-4 py-1.5 text-xs`}>
          Envoyer
        </SubmitButton>
      </div>
    </form>
  );
}
