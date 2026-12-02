"use client";

import { ChevronRight } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import type { SubscriptionTier } from "@/types";
import { useI18n } from "@/app/contexts/I18nContext";

interface PersonalizationTabProps {
  onCustomInstructions: () => void;
  onManageNotes: () => void;
  subscription?: SubscriptionTier;
}

const PersonalizationTab = ({
  onCustomInstructions,
  onManageNotes,
  subscription,
}: PersonalizationTabProps) => {
  const { t } = useI18n();
  const userCustomization = useQuery(
    api.userCustomization.getUserCustomization,
    {},
  );
  const saveCustomization = useMutation(
    api.userCustomization.saveUserCustomization,
  );

  return (
    <div className="space-y-6">
      {/* Personalization Section */}
      <div>
        <div className="space-y-4">
          <div
            className="flex items-center justify-between py-3 border-b cursor-pointer hover:bg-muted/50 transition-colors rounded-md px-2 -mx-2"
            onClick={onCustomInstructions}
          >
            <div>
              <div className="font-medium">{t("personalizationTab.customInstructions")}</div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {t("personalizationTab.configure")}
              <ChevronRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      {subscription && (
        <div>
          <h3 className="text-lg font-medium mb-4 pb-2 border-b">{t("personalizationTab.notes")}</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b">
              <div>
                <div className="font-medium">{t("personalizationTab.enableNotes")}</div>
                <div className="text-sm text-muted-foreground">
                  {t("personalizationTab.notesDescription")}
                </div>
              </div>
              <Switch
                checked={userCustomization?.include_notes ?? true}
                onCheckedChange={async (checked) => {
                  try {
                    await saveCustomization({
                      include_notes: checked,
                    });
                  } catch (error) {
                    console.error("Failed to save customization:", error);
                    const errorMessage =
                      error instanceof ConvexError
                        ? (error.data as { message?: string })?.message ||
                          error.message ||
                          t("personalization.saveFailed")
                        : error instanceof Error
                          ? error.message
                          : t("personalization.saveFailed");
                    toast.error(errorMessage);
                  }
                }}
                aria-label={t("personalizationTab.toggleNotes")}
              />
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium">{t("personalizationTab.manageNotes")}</div>
              </div>
              <Button variant="outline" size="sm" onClick={onManageNotes}>
                {t("dataControls.manage")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { PersonalizationTab };
