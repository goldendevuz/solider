import { StickyNote, List, Pencil, Trash2 } from "lucide-react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { translate, type MessageKey } from "@/lib/i18n/translate";

export type NotesToolName =
  | "create_note"
  | "list_notes"
  | "update_note"
  | "delete_note";

export type NotesActionType = "create" | "list" | "update" | "delete";

export const getNotesIcon = (toolName: NotesToolName, className?: string) => {
  const props = className ? { className } : {};
  switch (toolName) {
    case "create_note":
      return <StickyNote aria-hidden="true" {...props} />;
    case "list_notes":
      return <List aria-hidden="true" {...props} />;
    case "update_note":
      return <Pencil aria-hidden="true" {...props} />;
    case "delete_note":
      return <Trash2 aria-hidden="true" {...props} />;
    default:
      return <StickyNote aria-hidden="true" {...props} />;
  }
};

const STREAMING_ACTION_KEYS: Record<NotesToolName, MessageKey> = {
  create_note: "tools.creatingNote",
  list_notes: "tools.listingNotes",
  update_note: "tools.updatingNote",
  delete_note: "tools.deletingNote",
};

const FAILED_ACTION_KEYS: Record<NotesToolName, MessageKey> = {
  create_note: "tools.failedCreateNote",
  list_notes: "tools.failedListNotes",
  update_note: "tools.failedUpdateNote",
  delete_note: "tools.failedDeleteNote",
};

const COMPLETED_ACTION_KEYS: Record<NotesToolName, MessageKey> = {
  create_note: "tools.createdNote",
  list_notes: "tools.listedNotes",
  update_note: "tools.updatedNote",
  delete_note: "tools.deletedNote",
};

export const getNotesStreamingActionText = (
  toolName: NotesToolName,
  locale: Locale = DEFAULT_LOCALE,
): string => translate(locale, STREAMING_ACTION_KEYS[toolName] ?? "tools.processingNote");

export const getNotesActionText = (
  toolName: NotesToolName,
  isFailure = false,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  if (isFailure) {
    return translate(
      locale,
      FAILED_ACTION_KEYS[toolName] ?? "tools.noteActionFailed",
    );
  }
  return translate(
    locale,
    COMPLETED_ACTION_KEYS[toolName] ?? "tools.noteAction",
  );
};

export const getNotesActionType = (
  toolName: NotesToolName,
): NotesActionType => {
  switch (toolName) {
    case "create_note":
      return "create";
    case "list_notes":
      return "list";
    case "update_note":
      return "update";
    case "delete_note":
      return "delete";
    default:
      return "list";
  }
};
