import { memo } from "react";
import { BookOpenCheck, Search } from "lucide-react";

import ToolBlock from "@/components/ui/tool-block";
import type { ChatStatus } from "@/types/chat";
import { formatSubagentSkillLabel } from "../SubagentSkillBadges";
import { useI18n } from "@/app/contexts/I18nContext";
import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";

type SubagentSkillToolName = "search_skills" | "load_skill";

const skillIdsFromPart = (part: any): string[] => {
  const outputSkills = part.output?.skills;
  if (Array.isArray(outputSkills)) {
    return outputSkills.filter(
      (skill: unknown): skill is string => typeof skill === "string",
    );
  }

  const inputSkills = part.input?.skills;
  return Array.isArray(inputSkills)
    ? inputSkills.filter(
        (skill: unknown): skill is string => typeof skill === "string",
      )
    : [];
};

const skillTarget = (part: any): string | undefined => {
  const labels = skillIdsFromPart(part).map(formatSubagentSkillLabel);
  return labels.length > 0 ? labels.join(", ") : undefined;
};

const searchTarget = (part: any, locale: Locale): string | undefined => {
  if (typeof part.input?.query === "string" && part.input.query.trim()) {
    return part.input.query.trim();
  }
  if (typeof part.input?.category === "string" && part.input.category.trim()) {
    return part.input.category.trim();
  }
  if (Array.isArray(part.output?.results)) {
    return translate(locale, "tools.skillSearchResults", {
      count: part.output.results.length,
    });
  }
  return undefined;
};

export const SubagentSkillToolHandler = memo(function SubagentSkillToolHandler({
  part,
  status,
  toolName,
}: {
  part: any;
  status: ChatStatus;
  toolName: SubagentSkillToolName;
}) {
  const { t, locale } = useI18n();
  const { errorText, output, state, toolCallId } = part;
  const isSearch = toolName === "search_skills";
  const isWaiting =
    status === "streaming" &&
    (state === "input-streaming" || state === "input-available");
  const target = isSearch ? searchTarget(part, locale) : skillTarget(part);
  const Icon = isSearch ? Search : BookOpenCheck;

  if (isWaiting) {
    return (
      <ToolBlock
        key={toolCallId}
        icon={<Icon aria-hidden />}
        action={t(isSearch ? "tools.searchingSkills" : "tools.loadingSkills")}
        target={target}
        isShimmer
      />
    );
  }

  if (state === "output-available") {
    if (output?.success === false) {
      return (
        <ToolBlock
          key={toolCallId}
          icon={<Icon aria-hidden />}
          action={t(
            isSearch ? "tools.skillSearchFailed" : "tools.skillLoadFailed",
          )}
          target={output.error}
        />
      );
    }

    const skillCount = skillIdsFromPart(part).length;
    return (
      <ToolBlock
        key={toolCallId}
        icon={<Icon aria-hidden />}
        action={
          isSearch
            ? t("tools.searchedSkills")
            : skillCount === 1
              ? t("tools.loadedOneSkill")
              : t("tools.loadedManySkills", { count: skillCount })
        }
        target={target}
      />
    );
  }

  if (state === "output-error") {
    return (
      <ToolBlock
        key={toolCallId}
        icon={<Icon aria-hidden />}
        action={t(
          isSearch ? "tools.skillSearchFailed" : "tools.skillLoadFailed",
        )}
        target={errorText}
      />
    );
  }

  return null;
});
