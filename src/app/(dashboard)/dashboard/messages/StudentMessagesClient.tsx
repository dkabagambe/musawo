"use client";

import ConversationPanel, { ConversationUser } from "@/components/messaging/ConversationPanel";

interface Props {
  currentUserId: string;
  openWithUser?: ConversationUser | null;
}

export default function StudentMessagesClient({ currentUserId, openWithUser }: Props) {
  return (
    <div className="flex-1 min-h-0 overflow-hidden h-full">
      <ConversationPanel
        currentUserId={currentUserId}
        openWithUser={openWithUser}
        fullPage={true}
      />
    </div>
  );
}
