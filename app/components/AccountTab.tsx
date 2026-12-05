"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/app/contexts/I18nContext";
import DeleteAccountDialog from "./DeleteAccountDialog";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** Hisob sozlamalari: til va hisobni o'chirish. Tarif/to'lov yo'q: loyiha notijorat. */
const AccountTab = () => {
  const { t } = useI18n();
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {t("settings.accountHint")}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="font-medium">{t("settings.language")}</div>
        <LanguageSwitcher />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-medium">{t("settings.deleteAccount")}</div>
        <Button
          data-testid="delete-account-button"
          variant="destructive"
          size="sm"
          onClick={() => setShowDeleteAccount(true)}
          aria-label={t("settings.deleteAccount")}
        >
          {t("settings.delete")}
        </Button>
      </div>

      <DeleteAccountDialog
        open={showDeleteAccount}
        onOpenChange={setShowDeleteAccount}
      />
    </div>
  );
};

export { AccountTab };
