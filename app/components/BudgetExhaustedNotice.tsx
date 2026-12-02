import type { ChatMode, LimitRescueRequest, SelectedModel } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/app/contexts/I18nContext";

interface BudgetExhaustedNoticeProps {
  onContinue?: (
    selectedModelOverride?: SelectedModel,
    limitRescue?: LimitRescueRequest,
  ) => void | Promise<void>;
  mode?: ChatMode;
  pending?: boolean;
}

/**
 * Bepul quvvat tugagan to'xtatilgan ish uchun xabar. To'lov yoki tarif taklifi
 * yo'q: Solider notijorat, limit faqat umumiy quvvatni himoya qiladi.
 */
export const BudgetExhaustedNotice = ({
  onContinue,
  pending = false,
}: BudgetExhaustedNoticeProps) => {
  const { t } = useI18n();

  return (
    <div
      data-testid="budget-exhausted-notice"
      className="mb-2 flex flex-col gap-2 rounded-[22px] border border-black/8 bg-input-chat px-3 py-2.5 dark:border-border"
    >
      <p className="text-sm text-foreground">{t("limits.stopped")}</p>
      <p className="text-xs text-muted-foreground">{t("limits.freeForever")}</p>
      {onContinue ? (
        <div>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => void onContinue()}
            className="h-7 text-xs font-medium"
          >
            {t("limits.retry")}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
