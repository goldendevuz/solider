import React from "react";
import {
  Edit,
  Eye,
  FileText,
  Terminal,
  Search,
  FolderSearch,
  StickyNote,
  ShieldAlert,
  FileDown,
  Radar,
  CircleAlert,
} from "lucide-react";
import {
  isSidebarFile,
  isSidebarTerminal,
  isSidebarProxy,
  isSidebarWebSearch,
  isSidebarNotes,
  isSidebarFinding,
  isSidebarToolError,
  isSidebarSharedFiles,
  type SidebarContent,
  type NoteCategory,
} from "@/types/chat";
import {
  getShellActionLabel,
  getTerminalFailureAction,
  formatSendInput,
  isInteractiveShellAction,
} from "./tools/shell-tool-utils";
import {
  getProxyActionLabel,
  getProxyCompletedLabel,
} from "./tools/ProxyToolHandler";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

// ---------------------------------------------------------------------------
// Generic helpers
// ---------------------------------------------------------------------------

export function getCategoryColor(category: NoteCategory): string {
  switch (category) {
    case "findings":
      return "text-red-500";
    case "methodology":
      return "text-blue-500";
    case "questions":
      return "text-yellow-500";
    case "plan":
      return "text-green-500";
    default:
      return "text-muted-foreground";
  }
}

const LANGUAGE_MAP: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  rb: "ruby",
  go: "go",
  rs: "rust",
  java: "java",
  c: "c",
  cpp: "cpp",
  h: "c",
  hpp: "cpp",
  css: "css",
  scss: "scss",
  sass: "sass",
  html: "html",
  xml: "xml",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  md: "markdown",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  fish: "bash",
  sql: "sql",
  php: "php",
  swift: "swift",
  kt: "kotlin",
  scala: "scala",
  clj: "clojure",
  hs: "haskell",
  elm: "elm",
  vue: "vue",
  svelte: "svelte",
};

export function getLanguageFromPath(filePath: string): string {
  const extension = filePath.split(".").pop()?.toLowerCase() || "";
  return LANGUAGE_MAP[extension] || "text";
}

// ---------------------------------------------------------------------------
// Sidebar metadata helpers (action text, icon, tool name, display target)
// ---------------------------------------------------------------------------

export function getActionText(
  content: SidebarContent,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (isSidebarFile(content)) {
    if (content.isExecuting) {
      const streamingActionMap = {
        viewing: translate(locale, "tools.viewing"),
        reading: translate(locale, "tools.reading"),
        creating: translate(locale, "tools.creating"),
        editing: translate(locale, "tools.editing"),
        writing: translate(locale, "tools.writingTo"),
        searching: translate(locale, "tools.searching"),
        appending: translate(locale, "tools.appendingTo"),
      };
      return streamingActionMap[content.action || "reading"];
    }
    const completedActionMap = {
      viewing: translate(locale, "tools.viewed"),
      reading: translate(locale, "tools.read"),
      creating: translate(locale, "tools.wrote"),
      editing: translate(locale, "tools.successfullyEdited"),
      writing: translate(locale, "tools.wrote"),
      searching: translate(locale, "tools.searchResults"),
      appending: translate(locale, "tools.appended"),
    };
    return completedActionMap[content.action || "reading"];
  }

  if (isSidebarProxy(content)) {
    if (content.isExecuting) {
      return getProxyActionLabel(content.proxyAction, locale);
    }
    return getProxyCompletedLabel(
      content.proxyAction,
      locale,
      "tools.shellExecuted",
    );
  }

  if (isSidebarTerminal(content)) {
    if (content.executionPhase === "stopped") {
      return translate(locale, "tools.stoppedCommand");
    }
    if (content.executionPhase === "reviewing") {
      return translate(locale, "tools.reviewing");
    }
    if (content.executionPhase === "awaiting_approval") {
      return translate(locale, "tools.awaitingApproval");
    }
    if (content.executionPhase === "failed") {
      return getTerminalFailureAction(undefined, content.shellAction, locale);
    }
    return getShellActionLabel({
      isShellTool: !!content.shellAction,
      action: content.shellAction,
      isActive: content.isExecuting,
      interactive: content.isInteractive,
      isBackground: content.isBackground,
      exitCode: content.exitCode,
      locale,
    });
  }

  if (isSidebarWebSearch(content)) {
    return translate(
      locale,
      content.isSearching ? "tools.searchingWeb" : "tools.searchResults",
    );
  }

  if (isSidebarNotes(content)) {
    if (content.isExecuting) {
      const streamingActionMap = {
        create: translate(locale, "tools.creatingNote"),
        list: translate(locale, "tools.listingNotes"),
        update: translate(locale, "tools.updatingNote"),
        delete: translate(locale, "tools.deletingNote"),
      };
      return streamingActionMap[content.action];
    }
    const completedActionMap = {
      create: translate(locale, "tools.createdNote"),
      list: translate(locale, "tools.toolNameNotes"),
      update: translate(locale, "tools.updatedNote"),
      delete: translate(locale, "tools.deletedNote"),
    };
    return completedActionMap[content.action];
  }

  if (isSidebarFinding(content)) {
    return translate(locale, "tools.savedReport");
  }

  if (isSidebarToolError(content)) {
    return translate(locale, "tools.needsAttention");
  }

  if (isSidebarSharedFiles(content)) {
    if (content.isExecuting) {
      const ready = content.files.length;
      const total = content.requestedPaths.length;
      return ready > 0
        ? translate(locale, "tools.sharingFilesProgress", { ready, total })
        : translate(locale, "tools.preparingFiles");
    }
    const count = content.files.length;
    return translate(
      locale,
      count === 1 ? "tools.sharedOneFile" : "tools.sharedManyFiles",
      { count },
    );
  }

  return translate(locale, "tools.unknownAction");
}

const iconClass = "w-5 h-5 text-muted-foreground";

export function getSidebarIcon(content: SidebarContent): React.ReactNode {
  if (isSidebarFile(content)) {
    if (content.action === "viewing") {
      return content.kind === "pdf" ? (
        <FileText className={iconClass} />
      ) : (
        <Eye className={iconClass} />
      );
    }
    if (content.action === "searching") {
      return <FolderSearch className={iconClass} />;
    }
    return <Edit className={iconClass} />;
  }
  if (isSidebarProxy(content)) return <Radar className={iconClass} />;
  if (isSidebarTerminal(content)) return <Terminal className={iconClass} />;
  if (isSidebarWebSearch(content)) return <Search className={iconClass} />;
  if (isSidebarNotes(content)) return <StickyNote className={iconClass} />;
  if (isSidebarFinding(content)) return <ShieldAlert className={iconClass} />;
  if (isSidebarToolError(content)) {
    return <CircleAlert className="h-5 w-5 text-destructive" />;
  }
  if (isSidebarSharedFiles(content)) return <FileDown className={iconClass} />;
  return <Edit className={iconClass} />;
}

export function getToolName(
  content: SidebarContent,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (isSidebarFile(content)) {
    if (content.action === "viewing") {
      return translate(locale, "tools.toolRoleViewer");
    }
    return translate(
      locale,
      content.action === "searching"
        ? "tools.toolRoleFileSearch"
        : "tools.toolRoleEditor",
    );
  }
  if (isSidebarProxy(content)) return translate(locale, "computerSidebar.proxy");
  if (isSidebarTerminal(content)) {
    const interactive =
      content.session || isInteractiveShellAction(content.shellAction);
    return translate(
      locale,
      interactive ? "tools.toolRoleInteractiveTerminal" : "tools.toolNameTerminal",
    );
  }
  if (isSidebarWebSearch(content)) {
    return translate(locale, "computerSidebar.search");
  }
  if (isSidebarNotes(content)) return translate(locale, "computerSidebar.notes");
  if (isSidebarFinding(content)) {
    return translate(locale, "tools.toolRoleFindings");
  }
  if (isSidebarToolError(content)) return content.toolName;
  if (isSidebarSharedFiles(content)) {
    return translate(locale, "tools.toolRoleDownloads");
  }
  return translate(locale, "tools.defaultToolName");
}

export function getDisplayTarget(
  content: SidebarContent,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (isSidebarFile(content)) {
    return content.path.split("/").pop() || content.path;
  }
  if (isSidebarProxy(content)) {
    // Strip the tool name prefix (e.g. "send_request POST https://...") to avoid repeating the action
    const spaceIndex = content.command.indexOf(" ");
    return spaceIndex !== -1 ? content.command.slice(spaceIndex + 1) : "";
  }
  if (isSidebarTerminal(content)) {
    if (content.shellAction === "send" && content.input) {
      if (Array.isArray(content.input)) {
        return content.input.map((t) => formatSendInput(t)).join(" ");
      }
      return formatSendInput(content.input);
    }
    return content.command;
  }
  if (isSidebarWebSearch(content)) return content.query;
  if (isSidebarNotes(content)) {
    if (content.action === "list") {
      return translate(
        locale,
        content.totalCount === 1
          ? "tools.notesCountOne"
          : "tools.notesCountMany",
        { count: content.totalCount },
      );
    }
    return content.affectedTitle || "";
  }
  if (isSidebarFinding(content)) return content.title;
  if (isSidebarToolError(content)) return content.action;
  if (isSidebarSharedFiles(content)) {
    const names = content.files.length
      ? content.files.map((f) => f.name)
      : content.requestedPaths.map((p) => p.split("/").pop() || p);
    return names.join(", ");
  }
  return "";
}
