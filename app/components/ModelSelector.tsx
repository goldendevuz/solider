"use client";

import { Brain, Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { ChatMode, SelectedModel } from "@/types/chat";
import type { CatalogEntry, ModelCatalog } from "@/lib/ai/model-catalog";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/app/contexts/I18nContext";
import { useModelCatalog } from "@/app/hooks/useModelCatalog";
import { PriceBadge } from "./ModelSelector/PriceBadge";

interface ModelSelectorProps {
  value: SelectedModel;
  onChange: (model: SelectedModel) => void;
  mode: ChatMode;
}

/** Saqlangan tanlovga mos yozuv: aynan o'zi, yoki bir xil modelga birlashtirilgani. */
export const findEntryForValue = (
  entries: CatalogEntry[],
  value: SelectedModel,
): CatalogEntry | undefined =>
  entries.find((entry) => entry.id === value) ??
  entries.find((entry) => entry.aliases.includes(value)) ??
  entries.find((entry) => entry.id === "auto");

const ModelRow = ({
  entry,
  isSelected,
  mobile,
  onSelect,
}: {
  entry: CatalogEntry;
  isSelected: boolean;
  mobile: boolean;
  onSelect: (entry: CatalogEntry) => void;
}) => {
  const { t } = useI18n();
  const [primary, ...backups] = entry.models;
  const isAuto = entry.id === "auto";

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      aria-pressed={isSelected}
      className={`group w-full flex items-start gap-2.5 px-2.5 rounded-lg text-left transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
        mobile ? "py-3" : "py-2"
      } ${isSelected ? "bg-accent text-accent-foreground" : "hover:bg-muted active:bg-muted"}`}
    >
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-medium text-popover-foreground">
            {isAuto ? t("models.auto") : primary.name}
          </span>
          {entry.thinking && (
            <Brain
              className="h-3 w-3 text-muted-foreground/60"
              aria-label={t("models.thinking")}
            />
          )}
          <PriceBadge price={entry.price} />
        </div>
        {isAuto ? (
          <p className="text-xs text-muted-foreground leading-snug">
            {t("models.autoHint")}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground leading-snug">
          {t("models.provider")}: {primary.provider}
          {backups.length > 0
            ? ` · ${backups.map((model) => model.name).join(", ")}`
            : ""}
        </p>
      </div>
      {isSelected ? <Check className="h-3.5 w-3.5 mt-1 shrink-0" /> : null}
    </button>
  );
};

const CatalogList = ({
  catalog,
  value,
  mobile,
  onSelect,
}: {
  catalog: ModelCatalog;
  value: SelectedModel;
  mobile: boolean;
  onSelect: (entry: CatalogEntry) => void;
}) => {
  const { t } = useI18n();
  const selected = findEntryForValue(catalog.entries, value);

  return (
    <div className="flex flex-col gap-px">
      {catalog.entries.map((entry) => (
        <ModelRow
          key={entry.id}
          entry={entry}
          isSelected={selected?.id === entry.id}
          mobile={mobile}
          onSelect={onSelect}
        />
      ))}
      {catalog.fallbackProviders.length > 0 && (
        <div className="mt-2 border-t border-border/50 px-2.5 pt-2 space-y-0.5">
          <p className="text-xs font-medium text-popover-foreground">
            {t("models.fallbackTitle")}
          </p>
          <p className="text-xs text-muted-foreground leading-snug">
            {t("models.fallbackHint")}
          </p>
          <p className="text-xs text-muted-foreground">
            {catalog.fallbackProviders.map((p) => p.name).join(" · ")}
          </p>
        </div>
      )}
      <p className="mt-2 px-2.5 text-xs text-muted-foreground leading-snug">
        {t("models.nonProfit")}
      </p>
    </div>
  );
};

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const isMobile = Boolean(useIsMobile());
  const { t } = useI18n();
  const state = useModelCatalog();

  const selected =
    state.status === "ready"
      ? findEntryForValue(state.catalog.entries, value)
      : undefined;
  const triggerLabel = !selected
    ? t("models.auto")
    : selected.id === "auto"
      ? t("models.auto")
      : selected.models[0].name;

  const handleSelect = (entry: CatalogEntry) => {
    onChange(entry.id);
    setOpen(false);
  };

  const body =
    state.status === "ready" ? (
      state.catalog.entries.length > 0 ? (
        <CatalogList
          catalog={state.catalog}
          value={value}
          mobile={isMobile}
          onSelect={handleSelect}
        />
      ) : (
        <p className="px-2.5 py-2 text-sm text-muted-foreground">
          {t("models.none")}
        </p>
      )
    ) : (
      <p className="px-2.5 py-2 text-sm text-muted-foreground" role="status">
        {state.status === "loading"
          ? t("models.loading")
          : t("models.loadError")}
      </p>
    );

  const trigger = (
    <Button
      variant="ghost"
      size="sm"
      onClick={isMobile ? () => setOpen(true) : undefined}
      aria-expanded={isMobile ? open : undefined}
      aria-haspopup={isMobile ? "dialog" : undefined}
      className="h-7 px-2 gap-1 text-sm font-medium rounded-md bg-transparent hover:bg-muted/30 focus-visible:ring-1 min-w-0 shrink"
    >
      <span className="truncate">{triggerLabel}</span>
      <ChevronDown className="h-3 w-3 ml-0.5 shrink-0" />
    </Button>
  );

  if (isMobile) {
    return (
      <>
        {trigger}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            className="rounded-t-2xl px-3 pb-8 pt-0 overscroll-contain"
          >
            <SheetHeader className="pb-1 pt-4">
              <SheetTitle className="text-base">{t("models.title")}</SheetTitle>
              <SheetDescription className="sr-only">
                {t("models.title")}
              </SheetDescription>
            </SheetHeader>
            {body}
          </SheetContent>
        </Sheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="w-[320px] max-w-[calc(100vw-24px)] p-1.5 rounded-xl"
        align="start"
      >
        {body}
      </PopoverContent>
    </Popover>
  );
}
