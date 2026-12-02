import { Button } from "@/components/ui/button";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Plus } from "lucide-react";
import { useI18n } from "../contexts/I18nContext";

interface AttachmentButtonProps {
  onAttachClick: () => void;
  disabled?: boolean;
}

/** Fayl biriktirish tugmasi: Solider notijorat, hamma foydalanuvchi uchun ochiq. */
export const AttachmentButton = ({
  onAttachClick,
  disabled = false,
}: AttachmentButtonProps) => {
  const { t } = useI18n();

  return (
    <TooltipPrimitive.Root>
      <TooltipTrigger asChild>
        <Button
          type="button"
          onClick={onAttachClick}
          variant="ghost"
          size="sm"
          className="h-8 w-8 min-w-0 rounded-md p-0 hover:bg-muted/30"
          aria-label={t("chat.attachFiles")}
          data-testid="attach-files-button"
          disabled={disabled}
        >
          <Plus className="size-5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{t("chat.addFiles")}</p>
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
};
