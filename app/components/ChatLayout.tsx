"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { useGlobalState } from "../contexts/GlobalState";
import { useI18n } from "../contexts/I18nContext";
import { useChats } from "../hooks/useChats";
import { useProjects } from "../hooks/useProjects";
import MainSidebar from "./Sidebar";
import { TopBar } from "./TopBar";
import { ConvexErrorBoundary } from "./ConvexErrorBoundary";
import {
  loadSettingsDialog,
  onOpenSettingsDialog,
} from "@/lib/utils/settings-dialog";

const SettingsDialog = dynamic(
  () => loadSettingsDialog().then((module) => module.SettingsDialog),
  {
    ssr: false,
    loading: () => null,
  },
);

/**
 * Shared layout for chat routes: top bar + main content slot, with tasks and
 * projects in a history drawer. Stays mounted across / and /c/[id] navigation.
 * Does NOT include the Computer Sidebar (right); that remains in ChatContent.
 */
export function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConvexErrorBoundary>
      <ChatLayoutContent>{children}</ChatLayoutContent>
    </ConvexErrorBoundary>
  );
}

function ChatLayoutContent({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const { chatSidebarOpen, setChatSidebarOpen } = useGlobalState();
  const panelRef = useRef<HTMLDivElement>(null);
  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState(false);
  // Keep list subscriptions in the layout so mobile overlay remounts do not refetch.
  const chatListData = useChats();
  const projectListData = useProjects();
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  // Settings dialog — local state, opened via custom event from anywhere
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [hasOpenedSettingsDialog, setHasOpenedSettingsDialog] = useState(false);
  const [settingsDialogTab, setSettingsDialogTab] = useState<string | null>(
    null,
  );

  const handleOpenSettings = useCallback((tab?: string) => {
    setHasOpenedSettingsDialog(true);
    setSettingsDialogTab(null);
    // Force a fresh state change even if the same tab is requested again
    queueMicrotask(() => {
      setSettingsDialogTab(tab ?? null);
      setSettingsDialogOpen(true);
    });
  }, []);

  useEffect(
    () => onOpenSettingsDialog(handleOpenSettings),
    [handleOpenSettings],
  );

  const historyOpen = isMobile ? chatSidebarOpen : desktopHistoryOpen;
  const openHistory = useCallback(() => {
    if (isMobile) setChatSidebarOpen(true);
    else setDesktopHistoryOpen(true);
  }, [isMobile, setChatSidebarOpen]);
  const closeHistory = useCallback(() => {
    if (isMobile) setChatSidebarOpen(false);
    else setDesktopHistoryOpen(false);
  }, [isMobile, setChatSidebarOpen]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setDesktopHistoryOpen(false);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Escape key handler and focus trap for mobile and compact desktop overlays.
  useEffect(() => {
    if (!historyOpen) return;

    // Store the previously focused element
    previousActiveElementRef.current = document.activeElement as HTMLElement;

    // Focus trap: Get all focusable elements within the panel
    const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
      const selector = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        '[tabindex]:not([tabindex="-1"])',
      ].join(", ");
      return Array.from(container.querySelectorAll<HTMLElement>(selector));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeHistory();
        return;
      }

      if (e.key !== "Tab" || !panelRef.current) return;

      const focusableElements = getFocusableElements(panelRef.current);
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift+Tab: if focus is on first element, move to last
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab: if focus is on last element, move to first
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    // Focus the first focusable element when overlay opens
    const focusFirstElement = () => {
      if (panelRef.current) {
        const focusableElements = getFocusableElements(panelRef.current);
        if (focusableElements.length > 0) {
          focusableElements[0].focus();
        } else {
          // If no focusable elements, focus the panel itself
          panelRef.current.focus();
        }
      }
    };

    // Small delay to ensure panel is rendered
    const timeoutId = setTimeout(focusFirstElement, 0);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus to previously focused element
      if (previousActiveElementRef.current) {
        previousActiveElementRef.current.focus();
      }
    };
  }, [closeHistory, historyOpen]);

  return (
    <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden">
      <TopBar onOpenHistory={openHistory} />

      {/* Main content slot - pages render here */}
      <div
        className={`flex min-h-0 flex-1 min-w-0 flex-col relative ${
          pathname === "/"
            ? ""
            : // Chat va topilmalar bitta oq varaqda: ichidagi bg-background ham oq bo'ladi.
              "overflow-hidden bg-card [--background:var(--card)] sm:m-3 sm:rounded-xl sm:border sm:border-border"
        }`}
      >
        {/* Billing status is checked on demand in Account settings. Keep the
            global layout free of billing/Stripe status requests. */}
        {children}
      </div>

      {/* Tasks and projects drawer. */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-[55] flex bg-black/50"
          onClick={closeHistory}
          data-testid="task-sidebar-overlay"
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("chatLayout.taskSidebarAria")}
            tabIndex={-1}
            className="h-full w-full max-w-80 bg-background shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <MainSidebar
              isMobileOverlay={true}
              onClose={closeHistory}
              chatListData={chatListData}
              projectListData={projectListData}
            />
          </div>
        </div>
      )}
      {/* Load settings on first use, then keep it mounted for close animations. */}
      {hasOpenedSettingsDialog && (
        <SettingsDialog
          open={settingsDialogOpen}
          onOpenChange={setSettingsDialogOpen}
          initialTab={settingsDialogTab}
        />
      )}
    </div>
  );
}
