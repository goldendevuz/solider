import React, { useState } from "react";
import { Download, Copy, Check, WrapText } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { downloadFile } from "@/lib/utils/file-download";
import { getCodeDownloadFilename } from "@/lib/utils/code-download-filename";
import { useI18n } from "@/app/contexts/I18nContext";

interface CodeActionButtonsProps {
  content: string;
  filename?: string;
  language?: string;
  isWrapped: boolean;
  onToggleWrap: () => void;
  variant?: "sidebar" | "codeblock";
  showDownload?: boolean;
  showCopy?: boolean;
  showWrap?: boolean;
}

export const CodeActionButtons: React.FC<CodeActionButtonsProps> = ({
  content,
  filename,
  language,
  isWrapped,
  onToggleWrap,
  variant = "codeblock",
  showDownload = true,
  showCopy = true,
  showWrap = true,
}) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (variant === "sidebar") {
        toast.success(t("ui.codeCopied"));
      }
    } catch (error) {
      console.error("Failed to copy code:", error);
      if (variant === "sidebar") {
        toast.error(t("ui.codeCopyFailed"));
      }
    }
  };

  const handleDownload = () => {
    downloadFile({
      filename: filename || getCodeDownloadFilename(language),
      content,
    });
  };

  const getButtonClasses = () => {
    if (variant === "sidebar") {
      return "inline-flex items-center justify-center rounded-md px-2.5 py-1.5 text-xs transition-colors text-muted-foreground hover:bg-background hover:text-foreground";
    }
    return "p-1.5 opacity-70 hover:opacity-100 transition-opacity rounded hover:bg-secondary text-muted-foreground";
  };

  const getWrapButtonClasses = () => {
    if (variant === "sidebar") {
      return `inline-flex items-center justify-center rounded-md px-2.5 py-1.5 text-xs transition-colors ${
        isWrapped
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:bg-background hover:text-foreground"
      }`;
    }
    return `p-1.5 transition-all rounded hover:bg-secondary text-muted-foreground ${
      isWrapped ? "opacity-100 bg-secondary" : "opacity-70"
    }`;
  };

  return (
    <div
      className={`flex items-center ${variant === "sidebar" ? "gap-0.5" : "space-x-2"}`}
    >
      {showDownload && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={handleDownload}
              className={getButtonClasses()}
              aria-label={t("ui.download")}
            >
              <Download size={14} />
            </button>
          </TooltipTrigger>
          <TooltipContent>{t("ui.download")}</TooltipContent>
        </Tooltip>
      )}

      {showWrap && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onToggleWrap}
              className={getWrapButtonClasses()}
              aria-label={
                isWrapped ? t("ui.disableWrap") : t("ui.enableWrap")
              }
            >
              <WrapText size={14} />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {isWrapped ? t("ui.disableWrap") : t("ui.enableWrap")}
          </TooltipContent>
        </Tooltip>
      )}

      {showCopy && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={handleCopy}
              className={getButtonClasses()}
              aria-label={copied ? t("ui.copied") : t("ui.copy")}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {copied ? t("ui.copied") : t("ui.copy")}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
};
