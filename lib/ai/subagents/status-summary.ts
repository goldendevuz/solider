import { SUBAGENT_ACTIVE_STATUSES, type SubagentStatus } from "./contracts";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

type AgentStatusRecord = {
  status?: unknown;
};

export const formatSubagentCountSummary = (
  agents: unknown,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const records = Array.isArray(agents) ? agents : [];
  const activeCount = records.reduce((count, record: AgentStatusRecord) => {
    const status = record?.status;
    return typeof status === "string" &&
      SUBAGENT_ACTIVE_STATUSES.has(status as SubagentStatus)
      ? count + 1
      : count;
  }, 0);

  return translate(locale, "tools.subagentCountSummary", {
    total: records.length,
    active: activeCount,
  });
};
