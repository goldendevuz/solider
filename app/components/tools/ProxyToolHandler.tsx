import React, { useMemo } from "react";
import ToolBlock from "@/components/ui/tool-block";
import { Radar } from "lucide-react";
import type { ChatStatus, SidebarProxy } from "@/types/chat";
import { isSidebarProxy } from "@/types/chat";
import { useToolSidebar } from "../../hooks/useToolSidebar";
import { isUserStoppedToolError } from "@/lib/chat/tool-abort-utils";
import { useI18n } from "@/app/contexts/I18nContext";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { translate, type MessageKey } from "@/lib/i18n/translate";

interface ProxyToolHandlerProps {
  part: any;
  status: ChatStatus;
  /** The tool name without "tool-" prefix, e.g. "list_requests" */
  toolName: string;
}

const PROXY_ACTION_LABEL_KEYS: Record<string, MessageKey> = {
  list_requests: "tools.proxyListingRequests",
  view_request: "tools.proxyViewingRequest",
  send_request: "tools.proxySendingRequest",
  scope_rules: "tools.proxyManagingScope",
  list_sitemap: "tools.proxyListingSitemap",
  view_sitemap_entry: "tools.proxyViewingSitemap",
};

const PROXY_COMPLETED_LABEL_KEYS: Record<string, MessageKey> = {
  list_requests: "tools.proxyListedRequests",
  view_request: "tools.proxyViewedRequest",
  send_request: "tools.proxySentRequest",
  scope_rules: "tools.proxyManagedScope",
  list_sitemap: "tools.proxyListedSitemap",
  view_sitemap_entry: "tools.proxyViewedSitemap",
};

export function getProxyActionLabel(
  toolName: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return translate(
    locale,
    PROXY_ACTION_LABEL_KEYS[toolName] ?? "tools.proxying",
  );
}

export function getProxyCompletedLabel(
  toolName: string,
  locale: Locale = DEFAULT_LOCALE,
  fallbackKey: MessageKey = "tools.proxied",
): string {
  return translate(locale, PROXY_COMPLETED_LABEL_KEYS[toolName] ?? fallbackKey);
}

// ---------------------------------------------------------------------------
// Output formatters — produce clean plain text for the sidebar code block
// ---------------------------------------------------------------------------

function padRight(str: string, len: number): string {
  return str.length >= len
    ? str.slice(0, len)
    : str + " ".repeat(len - str.length);
}

function formatListRequests(r: any, locale: Locale): string {
  const requests = r.requests ?? [];
  if (!requests.length) return translate(locale, "tools.proxyNoRequests");

  const lines: string[] = [
    translate(
      locale,
      r.total_count === 1
        ? "tools.proxyRequestsOne"
        : "tools.proxyRequestsMany",
      { total: r.total_count, returned: r.returned_count },
    ),
    "",
    `${"ID".padEnd(6)} ${"METHOD".padEnd(7)} ${"STATUS".padEnd(7)} ${"HOST".padEnd(30)} PATH`,
    `${"------"} ${"-------"} ${"------"} ${"------------------------------"} ----`,
  ];

  for (const req of requests) {
    const resp = req.response;
    const status = resp?.statusCode
      ? String(resp.statusCode).padEnd(7)
      : "---    ";
    const time = resp?.roundtripTime ? `${resp.roundtripTime}ms` : "";
    const id = String(req.id ?? "").padEnd(6);
    const method = padRight(req.method ?? "?", 7);
    const host = padRight(req.host ?? "", 30);
    const path = req.path ?? "/";
    lines.push(
      `${id} ${method} ${status} ${host} ${path}${time ? "  " + time : ""}`,
    );
  }

  return lines.join("\n");
}

function formatViewRequest(r: any, locale: Locale): string {
  if (r.matches) {
    const lines: string[] = [
      translate(
        locale,
        r.total_matches === 1
          ? "tools.proxyMatchesOne"
          : "tools.proxyMatchesMany",
        {
          total: r.total_matches,
          pattern: r.search_pattern ?? "",
          truncated: r.truncated
            ? translate(locale, "tools.proxyTruncated")
            : "",
        },
      ),
      "",
    ];
    for (const m of r.matches) {
      lines.push(`...${m.before}>>>${m.match}<<<${m.after}...`);
    }
    return lines.join("\n");
  }

  const header = r.has_more
    ? `${translate(locale, "tools.proxyLinesPage", {
        lines: r.showing_lines ?? "",
        page: r.page ?? 1,
        totalPages: r.total_pages ?? 1,
      })}\n\n`
    : "";
  return header + (r.content ?? "");
}

function formatSendRequest(r: any, locale: Locale): string {
  const lines: string[] = [];

  const code = r.status_code ?? 0;
  lines.push(`HTTP ${code}  ${r.response_time_ms ?? 0}ms  ${r.url ?? ""}`);

  const headers = r.headers ?? {};
  if (Object.keys(headers).length) {
    lines.push("");
    for (const [k, v] of Object.entries(headers)) {
      lines.push(`${k}: ${v}`);
    }
  }

  if (r.body) {
    lines.push("");
    lines.push(r.body);
    if (r.body_truncated) {
      lines.push(
        `\n${translate(locale, "tools.proxyBodyTruncated", {
          bytes: r.body_size ?? 0,
        })}`,
      );
    }
  }

  return lines.join("\n");
}

function formatScopeRules(r: any, locale: Locale): string {
  const allowLabel = translate(locale, "tools.proxyAllow");
  const denyLabel = translate(locale, "tools.proxyDeny");

  if (r.scope) {
    const s = r.scope;
    const lines = [`${s.name}  (id:${s.id})`];
    if (s.allowlist?.length)
      lines.push(`  ${allowLabel}: ${s.allowlist.join(", ")}`);
    if (s.denylist?.length)
      lines.push(`  ${denyLabel}:  ${s.denylist.join(", ")}`);
    if (r.message) lines.push(`\n${r.message}`);
    return lines.join("\n");
  }

  if (r.scopes) {
    if (!r.scopes.length) return translate(locale, "tools.proxyNoScopes");
    const lines = [
      translate(
        locale,
        r.count === 1 ? "tools.proxyScopesOne" : "tools.proxyScopesMany",
        { count: r.count },
      ),
      "",
    ];
    for (const s of r.scopes) {
      const allow = s.allowlist?.length ? s.allowlist.join(", ") : "*";
      lines.push(`  ${s.name} (${s.id})  ${allowLabel}: ${allow}`);
    }
    return lines.join("\n");
  }

  if (r.message) return r.message;
  return JSON.stringify(r, null, 2);
}

function formatListSitemap(r: any, locale: Locale): string {
  const entries = r.entries ?? [];
  if (!entries.length) return translate(locale, "tools.proxyNoSitemapEntries");

  const lines: string[] = [
    translate(
      locale,
      r.total_count === 1 ? "tools.proxyEntriesOne" : "tools.proxyEntriesMany",
      { total: r.total_count, showing: r.showing ?? "" },
    ),
    "",
  ];

  for (const e of entries) {
    const kind = e.kind === "DOMAIN" ? "[D]" : e.hasDescendants ? " > " : "   ";
    const status = e.request?.status ? `  ${e.request.status}` : "";
    const method = e.request?.method ? `${e.request.method} ` : "";
    const meta = e.metadata
      ? `  (${e.metadata.isTls ? "https" : "http"}:${e.metadata.port})`
      : "";
    lines.push(
      `${kind} ${String(e.id).padEnd(4)} ${method}${e.label}${meta}${status}`,
    );
  }

  return lines.join("\n");
}

function formatViewSitemapEntry(r: any, locale: Locale): string {
  const e = r.entry;
  if (!e) return JSON.stringify(r, null, 2);

  const lines: string[] = [`${e.label}  ${e.kind} (id:${e.id})`];

  if (e.metadata) {
    lines.push(
      `  ${translate(locale, "tools.proxyPort", {
        scheme: e.metadata.isTls ? "https" : "http",
        port: e.metadata.port,
      })}`,
    );
  }

  if (e.request) {
    const resp = e.request.response;
    const respInfo = resp
      ? ` -> ${resp.status}${resp.time_ms ? ` ${resp.time_ms}ms` : ""}${resp.size ? ` ${resp.size}B` : ""}`
      : "";
    lines.push(`  ${e.request.method} ${e.request.path ?? "/"}${respInfo}`);
  }

  const rel = e.related_requests;
  if (rel?.requests?.length) {
    lines.push(
      `\n${translate(locale, "tools.proxyRelatedRequests", { total: rel.total_count })}`,
      "",
    );
    for (const req of rel.requests) {
      const status = req.status ? `  ${req.status}` : "";
      const size = req.size ? `  ${req.size}B` : "";
      lines.push(
        `  ${padRight(req.method ?? "?", 7)} ${req.path ?? "/"}${status}${size}`,
      );
    }
  }

  return lines.join("\n");
}

export function formatProxyOutput(
  toolName: string,
  result: any,
  locale: Locale = "en",
): string {
  try {
    switch (toolName) {
      case "list_requests":
        return formatListRequests(result, locale);
      case "view_request":
        return formatViewRequest(result, locale);
      case "send_request":
        return formatSendRequest(result, locale);
      case "scope_rules":
        return formatScopeRules(result, locale);
      case "list_sitemap":
        return formatListSitemap(result, locale);
      case "view_sitemap_entry":
        return formatViewSitemapEntry(result, locale);
      default:
        return JSON.stringify(result, null, 2);
    }
  } catch {
    return JSON.stringify(result, null, 2);
  }
}

export const ProxyToolHandler = ({
  part,
  status,
  toolName,
}: ProxyToolHandlerProps) => {
  const { t, locale } = useI18n();
  const { toolCallId, state, input, output, errorText } = part;
  const isStoppedByUser = isUserStoppedToolError(errorText);

  const displayTarget = useMemo(() => {
    if (!input) return "";
    switch (toolName) {
      case "send_request":
        return input.method && input.url ? `${input.method} ${input.url}` : "";
      case "view_request":
        return input.request_id
          ? t("tools.proxyRequestTarget", { id: input.request_id })
          : "";
      case "list_requests":
        return input.httpql_filter || "";
      case "scope_rules":
        return input.action || "";
      case "view_sitemap_entry":
        return input.entry_id
          ? t("tools.proxyEntryTarget", { id: input.entry_id })
          : "";
      default:
        return input.explanation || "";
    }
  }, [input, t, toolName]);

  const displayCommand = useMemo(() => {
    const parts: string[] = [toolName];
    if (!input) return toolName;
    if (input.request_id) parts.push(`id:${input.request_id}`);
    if (input.method && input.url) parts.push(`${input.method} ${input.url}`);
    if (input.httpql_filter) parts.push(`filter:"${input.httpql_filter}"`);
    if (input.action) parts.push(input.action);
    if (input.entry_id) parts.push(`entry:${input.entry_id}`);
    return parts.join(" ");
  }, [input, toolName]);

  const finalOutput = useMemo(() => {
    if (errorText) return t("tools.proxyErrorPrefix", { error: errorText });
    if (output?.result?.error)
      return t("tools.proxyErrorPrefix", { error: output.result.error });
    if (output?.result)
      return formatProxyOutput(toolName, output.result, locale);
    return "";
  }, [output, errorText, toolName, locale, t]);

  const isExecuting = state === "input-available" && status === "streaming";

  const sidebarContent = useMemo((): SidebarProxy | null => {
    if (!input && !errorText && !output?.result?.error) return null;
    return {
      proxyAction: toolName,
      command: displayCommand,
      output: finalOutput,
      isExecuting,
      toolCallId,
    };
  }, [
    input,
    errorText,
    output?.result?.error,
    toolName,
    displayCommand,
    finalOutput,
    isExecuting,
    toolCallId,
  ]);

  const { handleOpenInSidebar, handleKeyDown } = useToolSidebar({
    toolCallId,
    content: sidebarContent,
    typeGuard: isSidebarProxy,
  });

  const getActionText = (): string => {
    if (state === "input-streaming") return t("tools.preparingProxyAction");
    if (isExecuting) return getProxyActionLabel(toolName, locale);
    if (output?.result?.error || errorText) {
      return t(
        isStoppedByUser
          ? "tools.stoppedProxyAction"
          : "tools.proxyActionFailed",
      );
    }
    return getProxyCompletedLabel(toolName, locale);
  };

  switch (state) {
    case "input-streaming":
      return status === "streaming" ? (
        <ToolBlock
          key={toolCallId}
          icon={<Radar />}
          action={getActionText()}
          isShimmer={true}
        />
      ) : null;
    case "input-available":
      return (
        <ToolBlock
          key={toolCallId}
          icon={<Radar />}
          action={getActionText()}
          target={displayTarget}
          isShimmer={status === "streaming"}
          isClickable={true}
          onClick={handleOpenInSidebar}
          onKeyDown={handleKeyDown}
        />
      );
    case "output-available":
      return (
        <ToolBlock
          key={toolCallId}
          icon={<Radar />}
          action={getActionText()}
          target={displayTarget}
          isClickable={true}
          onClick={handleOpenInSidebar}
          onKeyDown={handleKeyDown}
        />
      );
    case "output-error":
      return (
        <ToolBlock
          key={toolCallId}
          icon={<Radar />}
          action={t(
            isStoppedByUser
              ? "tools.stoppedProxyAction"
              : "tools.proxyActionFailed",
          )}
          target={displayTarget}
          isClickable={true}
          onClick={handleOpenInSidebar}
          onKeyDown={handleKeyDown}
        />
      );
    default:
      return null;
  }
};
