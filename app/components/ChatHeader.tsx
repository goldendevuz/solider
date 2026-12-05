"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { Sparkle, Split, Share } from "lucide-react";
import { useGlobalState } from "../contexts/GlobalState";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ShareDialog } from "./ShareDialog";
import { navigateToAuth } from "@/app/hooks/useTauri";
import { formatTaskTitle } from "@/app/utils/task-ui-copy";
import { useI18n } from "@/app/contexts/I18nContext";

interface ChatHeaderProps {
  hasMessages: boolean;
  hasActiveChat: boolean;
  chatTitle?: string | null;
  id?: string;
  chatData?:
    | {
        title?: string;
        branched_from_chat_id?: string;
        share_id?: string;
      }
    | null
    | undefined;
  chatSidebarOpen?: boolean;
  isExistingChat?: boolean;
  isChatNotFound?: boolean;
  branchedFromChatTitle?: string;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  hasMessages,
  hasActiveChat,
  chatTitle,
  id,
  chatData,
  isExistingChat = false,
  isChatNotFound = false,
  branchedFromChatTitle,
}) => {
  const { locale, t } = useI18n();
  const { user, loading } = useAuth();
  const {
    subscription,
    isCheckingProPlan,
  } = useGlobalState();
  const [showShareDialog, setShowShareDialog] = useState(false);
  const taskTitle = chatTitle ? formatTaskTitle(chatTitle, locale) : chatTitle;

  // Check if this is a branched chat
  const isBranchedChat = !!chatData?.branched_from_chat_id;
  const showEmptyStateHeader = !hasMessages && !hasActiveChat;
  // Show empty state header when no messages and no active chat
  if (showEmptyStateHeader) {
    // Kirgan foydalanuvchida yuqori menyu bor: bo'sh sarlavha joy egallamasin.
    if (loading || user) return null;

    return (
      <div className="flex-shrink-0">
        <header className="w-full px-6 max-sm:px-4 flex-shrink-0">
          {/* Desktop header */}
          <div className="py-[10px] flex gap-10 items-center justify-between max-md:hidden">
            <div className="flex items-center gap-2">
              {/* Removed sidebar toggle for desktop - handled by collapsed sidebar logo */}
            </div>
            <div className="flex flex-1 gap-2 justify-between items-center">
              <div className="flex gap-[40px]"></div>
              <div className="flex gap-2 items-center">
                {/* Show sign in/up buttons for non-logged-in users */}
                {!loading && !user && (
                  <>
                    <Button
                      onClick={() => navigateToAuth("/login")}
                      variant="default"
                      size="default"
                      className="min-w-[74px] rounded-[10px]"
                    >
                      {t("chatHeader.signIn")}
                    </Button>
                    <Button
                      onClick={() => navigateToAuth("/signup")}
                      variant="outline"
                      size="default"
                      className="min-w-16 rounded-[10px]"
                    >
                      {t("chatHeader.signUp")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mobile header */}
          <div className="py-3 flex items-center justify-between md:hidden">
            <div />
            <div className="flex items-center gap-2">
              {/* Show sign in/up buttons for non-logged-in users */}
              {!loading && !user && (
                <>
                  <Button
                    onClick={() => navigateToAuth("/login")}
                    variant="default"
                    size="sm"
                    className="rounded-[10px]"
                  >
                    {t("chatHeader.signIn")}
                  </Button>
                  <Button
                    onClick={() => navigateToAuth("/signup")}
                    variant="outline"
                    size="sm"
                    className="rounded-[10px]"
                  >
                    {t("chatHeader.signUp")}
                  </Button>
                </>
              )}
            </div>
          </div>
        </header>
      </div>
    );
  }

  // Show chat header when there are messages or active chat
  if (hasMessages || hasActiveChat) {
    return (
      <>
        <ShareDialog
          open={showShareDialog}
          onOpenChange={setShowShareDialog}
          chatId={id || ""}
          chatTitle={taskTitle || ""}
          existingShareId={chatData?.share_id}
        />
        <div className="border-b-2 border-foreground bg-background px-4 flex-shrink-0 sm:px-6">
          <div className="flex flex-row items-center justify-between py-3 gap-1 sticky top-0 z-10 bg-background flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex flex-row items-center gap-[6px] min-w-0 text-foreground text-xl font-extrabold tracking-tight">
                <span className="whitespace-nowrap text-ellipsis overflow-hidden flex items-center gap-2">
                  {isChatNotFound ? (
                    ""
                  ) : (
                    <>
                      {isBranchedChat && branchedFromChatTitle && (
                        <TooltipProvider delayDuration={300}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Split className="size-4 rotate-90 flex-shrink-0 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="text-xs">
                                {t("chatHeader.branchedFrom", {
                                  title: branchedFromChatTitle,
                                })}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      {taskTitle ||
                        (isExistingChat ? " " : t("chatHeader.newTask"))}
                    </>
                  )}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Share button stays in the desktop layout so title loading does not shift it. */}
              <button
                aria-label={t("chatHeader.share")}
                data-testid="share-chat-button"
                onClick={() => setShowShareDialog(true)}
                className={`relative flex-shrink-0 rounded-full h-[34px] px-3 py-0 text-sm font-medium transition-colors hover:bg-accent max-md:hidden ${
                  isExistingChat && id && taskTitle
                    ? ""
                    : "invisible pointer-events-none"
                }`}
              >
                <div className="flex w-full items-center justify-center gap-1.5">
                  <Share className="h-4 w-4 -ms-0.5" />
                  {t("chatHeader.share")}
                </div>
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return null;
};

export default ChatHeader;
