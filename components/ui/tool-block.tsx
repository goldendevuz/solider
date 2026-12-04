import React from "react";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { useI18n } from "@/app/contexts/I18nContext";

interface ToolBlockProps {
  icon: React.ReactNode;
  action: string;
  target?: string;
  isShimmer?: boolean;
  isClickable?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  ariaLabel?: string;
  accessibleLabel?: string;
}

const ToolBlock: React.FC<ToolBlockProps> = ({
  icon,
  action,
  target,
  isShimmer = false,
  isClickable = false,
  onClick,
  onKeyDown,
  ariaLabel,
  accessibleLabel,
}) => {
  const { t } = useI18n();
  const baseClasses =
    `rounded-xl px-3 py-[6px] border bg-card inline-flex max-w-full gap-[6px] items-center relative h-[38px] overflow-hidden transition-colors ${isShimmer ? "border-brand-line" : "border-border"}`;
  const clickableClasses = isClickable
    ? "cursor-pointer hover:border-brand-line hover:bg-muted"
    : "";

  const content = (
    <>
      {isShimmer && (
        <span
          className="size-1.5 shrink-0 rounded-full bg-brand motion-safe:animate-pulse"
          aria-hidden="true"
        />
      )}
      <div className="w-[21px] inline-flex items-center flex-shrink-0 text-foreground [&>svg]:h-4 [&>svg]:w-4">
        {icon}
      </div>
      <div className="max-w-[100%] truncate text-muted-foreground relative top-[-1px]">
        <span className="text-[13px]">
          {isShimmer ? <Shimmer>{action}</Shimmer> : action}
        </span>
        {target && (
          <span className="text-[12px] font-mono ml-[6px] text-foreground/60">
            {target}
          </span>
        )}
      </div>
    </>
  );

  return (
    <div className="flex-1 min-w-0">
      {isClickable ? (
        <button
          type="button"
          className={`${baseClasses} ${clickableClasses}`}
          onClick={onClick}
          onKeyDown={onKeyDown}
          aria-label={
            accessibleLabel ??
            ariaLabel ??
            (target ? t("ui.openInSidebarAria", { target }) : undefined)
          }
        >
          {content}
        </button>
      ) : (
        <div
          className={baseClasses}
          role={accessibleLabel ? "group" : undefined}
          aria-label={accessibleLabel}
        >
          {content}
        </div>
      )}
    </div>
  );
};

export default ToolBlock;
