"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { History, Search, ShieldAlert, SquarePen } from "lucide-react";
import { SoliderMark } from "@/components/icons/solider-mark";
import { useI18n } from "@/app/contexts/I18nContext";
import { useChats } from "../hooks/useChats";
import { useStartNewChat } from "../hooks/useStartNewChat";
import { useGlobalStateActions } from "../contexts/GlobalState";
import { MessageSearchDialog } from "./MessageSearchDialog";
import SidebarUserNav from "./SidebarUserNav";

const item =
  "flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
const idle = "text-brand-foreground/85 hover:bg-white/15 hover:text-brand-foreground";
const active = "bg-white text-[#2b2191]";

/** Ilovaning yuqori menyusi: chap panel o'rnini bosadi. */
export function TopBar({ onOpenHistory }: { onOpenHistory: () => void }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const startNewChat = useStartNewChat();
  const { closeSidebar } = useGlobalStateActions();
  const [searchOpen, setSearchOpen] = useState(false);
  // Qidiruv ochilganda vazifalar ro'yxati yuklangan bo'lishi kerak.
  useChats(searchOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const onFindings = pathname?.startsWith("/findings") ?? false;

  return (
    <header
      data-testid="top-bar"
      className="flex h-14 shrink-0 items-center gap-1 bg-[#3b2fc4] px-2 text-white [--brand-foreground:#fff] sm:px-5"
    >
      <Link
        href="/"
        onClick={() => startNewChat()}
        aria-label={t("sidebar.home")}
        className="mr-1 flex items-center gap-2.5 rounded-md text-lg font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:mr-6"
      >
        <SoliderMark width={30} height={30} className="rounded-lg ring-2 ring-white/70" />
        <span className="max-sm:hidden">Solider</span>
      </Link>
      <nav className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={() => startNewChat()}
          aria-label={t("sidebar.startNewTask")}
          aria-current={pathname === "/" ? "page" : undefined}
          className={`${item} ${pathname === "/" ? active : idle}`}
        >
          <SquarePen className="size-4" />
          <span className="max-md:hidden">{t("sidebar.newTask")}</span>
        </button>
        <Link
          href="/findings"
          onClick={closeSidebar}
          aria-label={t("sidebar.openFindings")}
          aria-current={onFindings ? "page" : undefined}
          className={`${item} ${onFindings ? active : idle}`}
        >
          <ShieldAlert className="size-4" />
          <span className="max-md:hidden">{t("sidebar.findings")}</span>
        </Link>
        <button
          type="button"
          onClick={onOpenHistory}
          aria-label={t("sidebar.history")}
          aria-haspopup="dialog"
          className={`${item} ${idle}`}
        >
          <History className="size-4" />
          <span className="max-md:hidden">{t("sidebar.history")}</span>
        </button>
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label={t("sidebar.search")}
          className={`${item} ${idle}`}
        >
          <Search className="size-4" />
          <span className="max-lg:hidden">{t("sidebar.search")}</span>
        </button>
        <SidebarUserNav isCollapsed />
      </div>
      <MessageSearchDialog isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
