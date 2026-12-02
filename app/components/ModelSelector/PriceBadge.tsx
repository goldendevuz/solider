"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useI18n } from "@/app/contexts/I18nContext";
import type { ModelPrice } from "@/lib/ai/model-catalog";

/** "Bepul" yoki "Pullik" belgisi; ustiga borganda nimani anglatishi tushuntiriladi. */
export function PriceBadge({ price }: { price: ModelPrice }) {
  const { t } = useI18n();
  const isFree = price === "free";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`inline-flex items-center rounded-full px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide cursor-default ${
            isFree
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
          }`}
        >
          {isFree ? t("models.freeBadge") : t("models.paidBadge")}
        </span>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        className="max-w-[240px] text-xs px-2.5 py-1.5"
      >
        {isFree ? t("models.freeHint") : t("models.paidHint")}
      </TooltipContent>
    </Tooltip>
  );
}
