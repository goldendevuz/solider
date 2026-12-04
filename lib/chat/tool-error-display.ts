import type { SidebarToolError } from "@/types/chat";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import type { MessageKey } from "@/lib/i18n/translate";

export const SAFE_TOOL_INPUT_ERROR_TEXT =
  "Some tool parameters did not match the required format.";

const TOOL_INPUT_VALIDATION_PATTERNS = [
  /invalid input for tool/i,
  /type validation failed/i,
  /invalid tool arguments?/i,
  /tool (?:input|arguments?).*(?:invalid|validation)/i,
] as const;

export function isToolInputValidationError(errorText: unknown): boolean {
  return (
    typeof errorText === "string" &&
    TOOL_INPUT_VALIDATION_PATTERNS.some((pattern) => pattern.test(errorText))
  );
}

const TOOL_DISPLAY_NAME_KEYS: Record<string, MessageKey> = {
  "tool-create_vulnerability_report": "tools.toolNameVulnerabilityReport",
  "tool-list_reports": "tools.toolNameReports",
  "tool-get_report": "tools.toolNameVulnerabilityReport",
  "tool-update_vulnerability_report": "tools.toolNameVulnerabilityReport",
  "tool-shell": "tools.toolNameTerminal",
  "tool-run_terminal_cmd": "tools.toolNameTerminal",
  "tool-interact_terminal_session": "tools.toolNameTerminal",
  "tool-file": "tools.toolNameFile",
  "tool-read_file": "tools.toolNameFileReader",
  "tool-write_file": "tools.toolNameFileWriter",
  "tool-delete_file": "tools.toolNameFileDeletion",
  "tool-search_replace": "tools.toolNameFileEditor",
  "tool-multi_edit": "tools.toolNameFileEditor",
  "tool-http_request": "tools.toolNameHttpRequest",
  "tool-web_search": "tools.toolNameWebSearch",
  "tool-open_url": "tools.toolNameUrlOpener",
  "tool-web": "tools.toolNameWeb",
  "tool-get_terminal_files": "tools.toolNameFileSharing",
  "tool-todo_write": "tools.toolNameTodoList",
  "tool-create_note": "tools.toolNameNotes",
  "tool-list_notes": "tools.toolNameNotes",
  "tool-update_note": "tools.toolNameNotes",
  "tool-delete_note": "tools.toolNameNotes",
  "tool-list_requests": "tools.toolNameProxy",
  "tool-view_request": "tools.toolNameProxy",
  "tool-send_request": "tools.toolNameProxy",
  "tool-scope_rules": "tools.toolNameProxy",
  "tool-list_sitemap": "tools.toolNameProxy",
  "tool-view_sitemap_entry": "tools.toolNameProxy",
};

export function getToolDisplayName(
  toolType: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const knownKey = TOOL_DISPLAY_NAME_KEYS[toolType];
  if (knownKey) return translate(locale, knownKey);

  const normalized = toolType
    .replace(/^tool-/, "")
    .replace(/[_-]+/g, " ")
    .trim();

  if (!normalized) return translate(locale, "tools.defaultToolName");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

const VALIDATION_PROBLEM_KEYS: Record<string, MessageKey> = {
  invalid_type: "tools.valInvalidType",
  invalid_format: "tools.valInvalidFormat",
  invalid_value: "tools.valInvalidValue",
  too_small: "tools.valTooSmall",
  too_big: "tools.valTooBig",
  custom: "tools.valCustom",
};

const formatFieldSegment = (
  segment: string | number,
  locale: Locale,
): string | null => {
  if (typeof segment === "number") return `#${segment + 1}`;
  if (!/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(segment)) return null;

  const knownLabels: Record<string, string> = {
    cve: "CVE",
    cwe: "CWE",
    cvss: "CVSS",
    cvss_breakdown: translate(locale, "tools.fieldCvssBreakdown"),
    poc_description: translate(locale, "tools.fieldPocDescription"),
    poc_script_code: translate(locale, "tools.fieldPocScriptCode"),
    code_locations: translate(locale, "tools.fieldCodeLocations"),
  };
  return (
    knownLabels[segment] ||
    segment.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase())
  );
};

const extractJsonArray = (value: string): string | null => {
  const start = value.indexOf("[");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < value.length; index += 1) {
    const character = value[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      continue;
    }

    if (character === '"') {
      inString = true;
    } else if (character === "[") {
      depth += 1;
    } else if (character === "]") {
      depth -= 1;
      if (depth === 0) return value.slice(start, index + 1);
    }
  }

  return null;
};

export function extractSafeToolValidationIssues(
  errorText: unknown,
  locale: Locale = DEFAULT_LOCALE,
): SidebarToolError["issues"] {
  if (!isToolInputValidationError(errorText) || typeof errorText !== "string") {
    return undefined;
  }

  const marker = errorText.match(/error message\s*:/i);
  if (marker?.index === undefined) return undefined;

  const serializedIssues = extractJsonArray(
    errorText.slice(marker.index + marker[0].length),
  );
  if (!serializedIssues) return undefined;

  try {
    const parsed = JSON.parse(serializedIssues);
    if (!Array.isArray(parsed)) return undefined;

    const seen = new Set<string>();
    const issues: NonNullable<SidebarToolError["issues"]> = [];

    for (const issue of parsed) {
      if (!issue || typeof issue !== "object" || !Array.isArray(issue.path)) {
        continue;
      }

      const fieldSegments = issue.path
        .slice(0, 4)
        .map((segment: unknown) =>
          typeof segment === "string" || typeof segment === "number"
            ? formatFieldSegment(segment, locale)
            : null,
        )
        .filter((segment: string | null): segment is string =>
          Boolean(segment),
        );
      const field =
        fieldSegments.join(" · ") ||
        translate(locale, "tools.toolInputFallbackField");
      const problemKey =
        typeof issue.code === "string"
          ? VALIDATION_PROBLEM_KEYS[issue.code]
          : undefined;
      const problem = translate(locale, problemKey ?? "tools.valDefault");
      const key = `${field}:${problem}`;
      if (seen.has(key)) continue;

      seen.add(key);
      issues.push({ field, problem });
      if (issues.length === 5) break;
    }

    return issues.length > 0 ? issues : undefined;
  } catch {
    return undefined;
  }
}

export function createToolInputErrorContent({
  toolType,
  toolCallId,
  errorText,
  locale = DEFAULT_LOCALE,
}: {
  toolType: string;
  toolCallId: string;
  errorText?: unknown;
  locale?: Locale;
}): SidebarToolError {
  const toolName = getToolDisplayName(toolType, locale);
  const isFinding = toolType === "tool-create_vulnerability_report";

  return {
    kind: "tool-error",
    errorKind: "validation",
    toolName,
    action: translate(
      locale,
      isFinding
        ? "tools.findingNotSavedAction"
        : "tools.toolInputNeedsAttention",
    ),
    title: isFinding
      ? translate(locale, "tools.findingNotSavedTitle")
      : translate(locale, "tools.toolCouldNotStart", { toolName }),
    summary: translate(
      locale,
      isFinding
        ? "tools.findingValidationSummary"
        : "tools.safeInputErrorSummary",
    ),
    nextStep: translate(
      locale,
      isFinding
        ? "tools.findingValidationNextStep"
        : "tools.fixToolParamsNextStep",
    ),
    issues: extractSafeToolValidationIssues(errorText, locale),
    isExecuting: false,
    toolCallId,
  };
}

export function getSafeToolErrorText(
  errorText: unknown,
  fallback: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (isToolInputValidationError(errorText)) {
    return translate(locale, "tools.safeInputError");
  }
  return typeof errorText === "string" && errorText.trim()
    ? errorText
    : fallback;
}

export function createFindingFailureContent({
  toolCallId,
  reason,
  locale = DEFAULT_LOCALE,
}: {
  toolCallId: string;
  reason:
    "validation" | "evidence" | "chat_not_found" | "general" | "invalid_result";
  locale?: Locale;
}): SidebarToolError {
  if (reason === "validation") {
    return createToolInputErrorContent({
      toolType: "tool-create_vulnerability_report",
      toolCallId,
      locale,
    });
  }

  const details =
    reason === "evidence"
      ? {
          title: translate(locale, "tools.findingEvidenceTitle"),
          summary: translate(locale, "tools.findingEvidenceSummary"),
          nextStep: translate(locale, "tools.findingEvidenceNextStep"),
        }
      : reason === "chat_not_found"
        ? {
            title: translate(locale, "tools.findingNotSavedTitle"),
            summary: translate(locale, "tools.findingChatNotFoundSummary"),
            nextStep: translate(locale, "tools.findingChatNotFoundNextStep"),
          }
        : reason === "invalid_result"
          ? {
              title: translate(locale, "tools.findingInvalidResultTitle"),
              summary: translate(locale, "tools.findingInvalidResultSummary"),
              nextStep: translate(locale, "tools.findingInvalidResultNextStep"),
            }
          : {
              title: translate(locale, "tools.findingNotSavedTitle"),
              summary: translate(locale, "tools.findingGeneralSummary"),
              nextStep: translate(locale, "tools.findingGeneralNextStep"),
            };

  return {
    kind: "tool-error",
    errorKind:
      reason === "chat_not_found"
        ? "not_found"
        : reason === "evidence"
          ? "validation"
          : "execution",
    toolName: translate(locale, "tools.toolNameVulnerabilityReport"),
    action: translate(locale, "tools.findingNotSavedAction"),
    ...details,
    isExecuting: false,
    toolCallId,
  };
}

export function createReportToolFailureContent({
  toolCallId,
  operation,
  reason,
  locale = DEFAULT_LOCALE,
}: {
  toolCallId: string;
  operation: "list" | "get" | "update";
  reason?: string;
  locale?: Locale;
}): SidebarToolError {
  const updating = operation === "update";
  const summaryKey: MessageKey =
    reason === "conflict"
      ? "tools.reportConflictSummary"
      : reason === "evidence"
        ? "tools.reportEvidenceSummary"
        : reason === "validation"
          ? "tools.reportValidationSummary"
          : reason === "duplicate"
            ? "tools.reportDuplicateSummary"
            : reason === "not_found" || reason === "chat_not_found"
              ? "tools.reportNotFoundSummary"
              : updating
                ? "tools.reportUpdateSummary"
                : "tools.reportReadSummary";
  return {
    kind: "tool-error",
    errorKind:
      reason === "not_found" || reason === "chat_not_found"
        ? "not_found"
        : reason === "validation" ||
            reason === "evidence" ||
            reason === "conflict" ||
            reason === "duplicate"
          ? "validation"
          : "execution",
    isExecuting: false,
    toolName: translate(
      locale,
      operation === "list"
        ? "tools.toolNameReports"
        : "tools.toolNameVulnerabilityReport",
    ),
    toolCallId,
    action: translate(
      locale,
      updating ? "tools.reportUpdateAction" : "tools.reportUnavailableAction",
    ),
    title: translate(
      locale,
      updating ? "tools.reportUpdateTitle" : "tools.reportUnavailableTitle",
    ),
    summary: translate(locale, summaryKey),
    nextStep: translate(
      locale,
      reason === "evidence"
        ? "tools.reportEvidenceNextStep"
        : updating
          ? "tools.reportUpdateNextStep"
          : "tools.reportReadNextStep",
    ),
  };
}
