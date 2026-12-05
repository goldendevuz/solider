"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Id } from "@/convex/_generated/dataModel";
import { useMoveChatToProject } from "@/app/hooks/useProjects";
import { formatTaskUiCopy } from "@/app/utils/task-ui-copy";
import { useI18n } from "@/app/contexts/I18nContext";

export const TASKS_DESTINATION = "tasks" as const;

type MoveDestination = Id<"projects"> | typeof TASKS_DESTINATION;

interface UseMoveChatToProjectActionOptions {
  chatId: string;
  currentProjectId?: Id<"projects">;
}

export function useMoveChatToProjectAction({
  chatId,
  currentProjectId,
}: UseMoveChatToProjectActionOptions) {
  const { t } = useI18n();
  const moveChatToProject = useMoveChatToProject();
  const movingDestinationRef = useRef<MoveDestination | null>(null);
  const [movingDestination, setMovingDestination] =
    useState<MoveDestination | null>(null);

  const startMove = (destination: MoveDestination) => {
    if (movingDestinationRef.current !== null) return false;

    movingDestinationRef.current = destination;
    setMovingDestination(destination);
    return true;
  };

  const finishMove = () => {
    movingDestinationRef.current = null;
    setMovingDestination(null);
  };

  const undoMove = async (projectId: Id<"projects"> | null) => {
    if (!startMove(projectId ?? TASKS_DESTINATION)) return;

    try {
      await moveChatToProject({ chatId, projectId });
      toast.success(t("chatToasts.moveUndone"));
    } catch (error) {
      console.error("Failed to undo task move:", error);
      toast.error(t("chatToasts.undoMoveFailed"), {
        description:
          error instanceof Error
            ? formatTaskUiCopy(error.message)
            : t("chatToasts.tryAgain"),
      });
    } finally {
      finishMove();
    }
  };

  const moveToProject = async (
    projectId: Id<"projects"> | null,
    projectName?: string,
  ): Promise<boolean> => {
    if (!startMove(projectId ?? TASKS_DESTINATION)) return false;

    try {
      const moved = await moveChatToProject({ chatId, projectId });
      if (moved) {
        toast.success(
          projectId === null
            ? t("chatToasts.removedFromProject")
            : t("chatToasts.movedToProject", { name: projectName ?? "" }),
          {
            action: {
              label: t("chatToasts.undo"),
              onClick: () => void undoMove(currentProjectId ?? null),
            },
          },
        );
      } else {
        toast.info(
          projectId === null
            ? t("chatToasts.alreadyInTasks")
            : t("chatToasts.alreadyInProject", { name: projectName ?? "" }),
        );
      }
      return true;
    } catch (error) {
      console.error("Failed to move chat to project:", error);
      toast.error(t("chatToasts.moveTaskFailed"), {
        description:
          error instanceof Error
            ? formatTaskUiCopy(error.message)
            : t("chatToasts.tryAgain"),
      });
      return false;
    } finally {
      finishMove();
    }
  };

  return { movingDestination, moveToProject };
}
