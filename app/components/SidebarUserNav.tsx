"use client";

import React from "react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import {
  LogOut,
  ChevronRight,
  Settings,
  CircleUserRound,
  Download,
  Info,
  ShieldCheck,
  Code2,
} from "lucide-react";
import Link from "next/link";
import { useIsMobile } from "@/hooks/use-mobile";
import { useIsStandalone } from "@/hooks/use-is-standalone";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { clientLogout } from "@/lib/utils/logout";
import {
  openSettingsDialog,
  preloadSettingsDialog,
} from "@/lib/utils/settings-dialog";
import { useI18n } from "@/app/contexts/I18nContext";
import { LanguageSwitcher } from "./LanguageSwitcher";

const SOURCE_CODE_URL = "https://github.com/goldendevuz/solider";

const openExternal = (url: string) => {
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (opened) opened.opener = null;
};

const SidebarUserNav = ({ isCollapsed = false }: { isCollapsed?: boolean }) => {
  const { user } = useAuth();
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const isStandalone = useIsStandalone();

  if (!user) return null;

  const displayName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.firstName || user.lastName || t("nav.guest");

  const initials =
    (user.firstName?.charAt(0) ?? "").toUpperCase() +
      (user.lastName?.charAt(0) ?? "").toUpperCase() ||
    user.email?.charAt(0)?.toUpperCase() ||
    "U";

  const avatar = (
    <Avatar data-testid="user-avatar" className="h-7 w-7">
      <AvatarImage
        src={user.profilePictureUrl || undefined}
        alt={displayName}
      />
      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
    </Avatar>
  );

  const triggerProps = {
    type: "button" as const,
    "aria-haspopup": "menu" as const,
    "aria-label": t("nav.openMenu", { name: displayName }),
    onPointerEnter: preloadSettingsDialog,
    onFocus: preloadSettingsDialog,
  };

  return (
    <div className="relative">
      <DropdownMenu
        onOpenChange={(open) => {
          if (open) preloadSettingsDialog();
        }}
      >
        <DropdownMenuTrigger asChild>
          {isCollapsed ? (
            <div className="mb-1">
              <button
                {...triggerProps}
                data-testid="user-menu-button-collapsed"
                className="flex items-center justify-center p-2 cursor-pointer hover:bg-sidebar-accent/50 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {avatar}
              </button>
            </div>
          ) : (
            <button
              {...triggerProps}
              data-testid="user-menu-button"
              className="flex items-center gap-3 p-3 cursor-pointer hover:bg-sidebar-accent/50 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 w-full text-left"
            >
              {avatar}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-sidebar-foreground truncate">
                  {displayName}
                </div>
                <div className="text-xs text-sidebar-accent-foreground truncate">
                  {t("nav.freeForever")}
                </div>
              </div>
            </button>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-[calc(var(--radix-dropdown-menu-trigger-width)-12px)] min-w-[240px] rounded-2xl py-1.5"
          align="center"
          side="top"
          sideOffset={0}
        >
          <DropdownMenuLabel className="font-normal py-1.5">
            <div className="flex items-center space-x-2">
              <CircleUserRound className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <p
                data-testid="user-email"
                className="leading-none text-muted-foreground truncate min-w-0 text-sm"
              >
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            data-testid="settings-button"
            onClick={() => openSettingsDialog()}
            className="py-1.5"
          >
            <Settings className="mr-2 h-4 w-4 text-foreground" />
            <span>{t("nav.settings")}</span>
          </DropdownMenuItem>

          {!isStandalone && (
            <DropdownMenuItem asChild className="py-1.5">
              <Link href="/download">
                <Download className="mr-2 h-4 w-4 text-foreground" />
                <span>
                  {isMobile ? t("nav.installApp") : t("nav.downloadApp")}
                </span>
              </Link>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <div className="px-2 py-1.5">
            <LanguageSwitcher className="w-full justify-between" />
          </div>

          <DropdownMenuSeparator />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <DropdownMenuItem className="gap-4 cursor-pointer py-1.5">
                <Info className="h-4 w-4 text-foreground" />
                <span>{t("nav.help")}</span>
                <ChevronRight className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={isMobile ? "top" : "right"}
              align={isMobile ? "center" : "start"}
              sideOffset={isMobile ? 8 : 4}
              className="rounded-2xl"
            >
              <DropdownMenuItem asChild className="py-1.5">
                <Link href="/trust">
                  <ShieldCheck className="mr-2 h-4 w-4 text-foreground" />
                  <span>{t("nav.trust")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => openExternal(SOURCE_CODE_URL)}
                className="py-1.5"
              >
                <Code2 className="mr-2 h-4 w-4 text-foreground" />
                <span>{t("nav.sourceCode")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenuItem
            data-testid="logout-button"
            onClick={() => clientLogout()}
            className="py-1.5"
          >
            <LogOut className="mr-2 h-4 w-4 text-foreground" />
            <span>{t("nav.logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default SidebarUserNav;
