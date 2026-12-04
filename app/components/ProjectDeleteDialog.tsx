"use client";

import { useDeletionConfirmation } from "@/app/hooks/useDeletionConfirmation";
import { useState } from "react";
import { toast } from "sonner";
import type { Doc } from "@/convex/_generated/dataModel";
import { useDeleteProject } from "@/app/hooks/useProjects";
import { useI18n } from "@/app/contexts/I18nContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ProjectDeleteDialogProps {
  project: Doc<"projects">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectDeleteDialog({
  project,
  open,
  onOpenChange,
}: ProjectDeleteDialogProps) {
  const confirmDeletion = useDeletionConfirmation();
  const deleteProject = useDeleteProject();
  const { t } = useI18n();
  const [isDeleting, setIsDeleting] = useState(false);

  const setOpen = (nextOpen: boolean) => {
    if (isDeleting) return;
    onOpenChange(nextOpen);
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await confirmDeletion(
        () => deleteProject({ projectId: project._id }),
        { projectId: project._id },
        t("projectDelete.deletingStatus"),
      );
      toast.success(t("projectDelete.deletedToast"));
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to delete project:", error);
      toast.error(t("projectDelete.deleteFailedToast"), {
        description:
          error instanceof Error ? error.message : t("projectDelete.tryAgain"),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("projectDelete.title", { name: project.name })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("projectDelete.description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>
            {t("projectDelete.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isDeleting}
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
          >
            {isDeleting ? t("projectDelete.deleting") : t("projectDelete.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
