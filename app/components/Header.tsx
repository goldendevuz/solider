"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { SoliderMark } from "@/components/icons/solider-mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { navigateToAuth } from "@/app/hooks/useTauri";
import { LayoutGrid, Menu, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@/app/contexts/I18nContext";
import { LanguageSwitcher } from "./LanguageSwitcher";

const publicNavigation = [
  { href: "/product", labelKey: "header.about", icon: LayoutGrid },
  { href: "/trust", labelKey: "header.trust", icon: ShieldCheck },
] as const;

export type PublicNavigationPath = (typeof publicNavigation)[number]["href"];

interface HeaderProps {
  chatTitle?: string;
  /** Path of the public page rendering the header, used to mark the current link. */
  currentPath?: PublicNavigationPath;
}

const Header: React.FC<HeaderProps> = ({ chatTitle, currentPath }) => {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const [menuTop, setMenuTop] = useState(0);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // The open menu sits directly under the (unchanged) header, so measure where the header ends.
  useLayoutEffect(() => {
    if (!menuOpen) return;
    const update = () => {
      const rect = headerRef.current?.getBoundingClientRect();
      setMenuTop(rect ? Math.max(0, rect.bottom) : 0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const signUp = () =>
    navigateToAuth("/signup", { preferSignInForReturningUser: true });

  return (
    <header
      ref={headerRef}
      className={cn(
        "w-full px-6 max-sm:px-4 flex-shrink-0 bg-background",
        menuOpen && "relative z-[70]",
      )}
    >
      {/* Desktop header */}
      <div className="py-[10px] flex gap-10 items-center justify-between max-md:hidden">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={t("header.home")}
        >
          <SoliderMark scale={0.15} />
          <span className="text-foreground text-xl font-semibold">Solider</span>
        </Link>
        <div className="flex flex-1 gap-2 justify-between items-center">
          {chatTitle ? (
            <div className="flex-1 text-center">
              <span className="text-foreground text-lg font-medium truncate">
                {chatTitle}
              </span>
            </div>
          ) : (
            <nav
              className="flex items-center gap-1"
              aria-label={t("header.primary")}
            >
              {publicNavigation.map((item) => {
                const isCurrent = item.href === currentPath;
                return (
                  <Button
                    key={item.href}
                    asChild
                    variant="ghost"
                    size="sm"
                    className={cn(
                      isCurrent
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Link
                      href={item.href}
                      aria-current={isCurrent ? "page" : undefined}
                    >
                      {t(item.labelKey)}
                    </Link>
                  </Button>
                );
              })}
            </nav>
          )}
          <div className="flex gap-2 items-center">
            <LanguageSwitcher />
            {!loading && !user && (
              <>
                <Button
                  data-testid="sign-in-button"
                  onClick={() => navigateToAuth("/login")}
                  variant="default"
                  size="default"
                  className="min-w-[74px] rounded-[10px]"
                >
                  {t("header.signIn")}
                </Button>
                <Button
                  data-testid="sign-up-button"
                  onClick={signUp}
                  variant="outline"
                  size="default"
                  className="min-w-16 rounded-[10px]"
                >
                  {t("header.getStarted")}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile header */}
      <div className="py-3 flex items-center justify-between md:hidden">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={t("header.home")}
        >
          <SoliderMark scale={0.12} />
          <span className="text-foreground text-lg font-semibold">Solider</span>
        </Link>
        <div className="flex items-center gap-2">
          {!loading && !user && (
            <>
              <Button
                data-testid="sign-in-button-mobile"
                onClick={() => navigateToAuth("/login")}
                variant="default"
                size="sm"
                className="rounded-[10px]"
              >
                {t("header.signIn")}
              </Button>
              <Button
                data-testid="sign-up-button-mobile"
                onClick={signUp}
                variant="outline"
                size="sm"
                className="rounded-[10px]"
              >
                {t("header.getStarted")}
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mr-2 size-10"
            aria-label={menuOpen ? t("header.closeNav") : t("header.openNav")}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu: appears under the header without moving it. */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label={t("header.navigation")}
          className="fixed inset-x-0 bottom-0 z-[60] overflow-y-auto bg-background px-6 py-4 max-sm:px-4 md:hidden"
          style={{ top: menuTop }}
        >
          <nav aria-label={t("header.mobile")}>
            <p className="text-xl font-semibold">{t("header.explore")}</p>
            <ul className="mt-3">
              {publicNavigation.map((item) => {
                const isCurrent = item.href === currentPath;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={isCurrent ? "page" : undefined}
                      className="flex items-center gap-4 rounded-lg py-3 text-lg font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          "flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted",
                          isCurrent && "bg-accent",
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      {t(item.labelKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-6">
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
