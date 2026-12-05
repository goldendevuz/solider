import type { ReactNode } from "react";
import { useState, useMemo } from "react";
import { Download, Copy, Check, WrapText } from "lucide-react";
import ShikiHighlighter from "react-shiki";
import {
  shouldUseShikiHighlighter,
  ShikiErrorBoundary,
} from "@/lib/utils/shiki";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { downloadFile } from "@/lib/utils/file-download";
import { getCodeDownloadFilename } from "@/lib/utils/code-download-filename";
import { useI18n } from "@/app/contexts/I18nContext";

interface ComputerCodeBlockProps {
  children: ReactNode;
  language?: string;
  wrap?: boolean;
  showButtons?: boolean;
}

export const ComputerCodeBlock = ({
  children,
  language,
  wrap = true,
  showButtons = true,
}: ComputerCodeBlockProps) => {
  const { t } = useI18n();
  const codeContent = String(children);
  const [copied, setCopied] = useState(false);
  const [isWrapped, setIsWrapped] = useState(wrap);

  // Check if language is supported by Shiki
  const shouldUsePlainText = useMemo(() => {
    return !shouldUseShikiHighlighter(language);
  }, [language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeContent.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  const handleDownload = () => {
    downloadFile({
      filename: getCodeDownloadFilename(language),
      content: codeContent,
    });
  };

  const handleToggleWrap = () => {
    setIsWrapped(!isWrapped);
  };

  return (
    <div className="shiki not-prose relative h-full w-full bg-transparent overflow-hidden">
      {/* Floating action buttons - only show if showButtons is true */}
      {showButtons && (
        <div className="absolute top-1 right-0 z-10 pl-1 pr-2">
          <div className="backdrop-blur-sm inline-flex h-7 items-center rounded-lg bg-muted/80 p-0.5 border border-border/50">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center justify-center rounded-md px-3 py-1 text-xs transition-colors text-muted-foreground hover:bg-background hover:text-foreground"
                  aria-label={t("codeBlock.download")}
                >
                  <Download size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{t("codeBlock.download")}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleToggleWrap}
                  className={`inline-flex items-center justify-center rounded-md px-3 py-1 text-xs transition-colors ${
                    isWrapped
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-background hover:text-foreground"
                  }`}
                  aria-label={
                    isWrapped
                      ? t("codeBlock.disableWrap")
                      : t("codeBlock.enableWrap")
                  }
                >
                  <WrapText size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {isWrapped
                  ? t("codeBlock.disableWrap")
                  : t("codeBlock.enableWrap")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center rounded-md px-3 py-1 text-xs transition-colors text-muted-foreground hover:bg-background hover:text-foreground"
                  aria-label={
                    copied ? t("codeBlock.copied") : t("codeBlock.copy")
                  }
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {copied ? t("codeBlock.copied") : t("codeBlock.copy")}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      )}

      {/* Code content - takes full available space */}
      <div className={`h-full w-full overflow-auto bg-background`}>
        {shouldUsePlainText ? (
          <pre
            className={`shiki not-prose relative bg-transparent text-sm font-[450] text-card-foreground h-full w-full px-[0.5em] py-[0.5em] rounded-none m-0 min-h-full min-w-0 ${
              isWrapped
                ? "whitespace-pre-wrap break-words word-break-break-word"
                : "whitespace-pre overflow-x-auto"
            }`}
          >
            <code className="bg-transparent">{codeContent}</code>
          </pre>
        ) : (
          <ShikiErrorBoundary
            fallback={
              <pre
                className={`shiki not-prose relative bg-transparent text-sm font-[450] text-card-foreground h-full w-full px-[0.5em] py-[0.5em] rounded-none m-0 min-h-full min-w-0 ${
                  isWrapped
                    ? "whitespace-pre-wrap break-words word-break-break-word"
                    : "whitespace-pre overflow-x-auto"
                }`}
              >
                <code className="bg-transparent">{codeContent}</code>
              </pre>
            }
          >
            <ShikiHighlighter
              language={language}
              theme="github-light"
              delay={150}
              addDefaultStyles={false}
              showLanguage={false}
              className={`shiki not-prose relative bg-transparent text-sm font-[450] text-card-foreground h-full w-full [&_pre]:!bg-transparent [&_pre]:px-[0.5em] [&_pre]:py-[0.5em] [&_pre]:rounded-none [&_pre]:m-0 [&_pre]:h-full [&_pre]:w-full [&_pre]:min-h-full [&_pre]:min-w-0 [&_code]:bg-transparent [&_span]:bg-transparent ${
                isWrapped
                  ? "[&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:word-break-break-word"
                  : "[&_pre]:whitespace-pre [&_pre]:overflow-x-auto"
              }`}
            >
              {codeContent}
            </ShikiHighlighter>
          </ShikiErrorBoundary>
        )}
      </div>
    </div>
  );
};
