import React, { memo } from "react";
import { UIMessage } from "@ai-sdk/react";
import ToolBlock from "@/components/ui/tool-block";
import { TodoBlock } from "@/components/ui/todo-block";
import { ListTodo } from "lucide-react";
import type { ChatStatus, Todo, TodoWriteInput } from "@/types";
import { isUserStoppedToolError } from "@/lib/chat/tool-abort-utils";
import { useI18n } from "@/app/contexts/I18nContext";

interface TodoToolHandlerProps {
  message: UIMessage;
  part: any;
  status: ChatStatus;
}

// Custom comparison for todo handler
function areTodoPropsEqual(
  prev: TodoToolHandlerProps,
  next: TodoToolHandlerProps,
): boolean {
  if (prev.status !== next.status) return false;
  if (prev.part.state !== next.part.state) return false;
  if (prev.part.toolCallId !== next.part.toolCallId) return false;
  if (prev.part.output !== next.part.output) return false;
  if (prev.part.input !== next.part.input) return false;
  if (prev.part.errorText !== next.part.errorText) return false;
  return true;
}

export const TodoToolHandler = memo(function TodoToolHandler({
  message,
  part,
  status,
}: TodoToolHandlerProps) {
  const { t } = useI18n();
  const { toolCallId, state, input, output, errorText } = part;
  const todoInput = input as TodoWriteInput;
  const isStoppedByUser = isUserStoppedToolError(errorText);
  const stoppedTodoAction = t(
    todoInput?.merge ? "tools.stoppedUpdatingTodo" : "tools.stoppedCreatingTodo",
  );
  const failedTodoAction = t(
    todoInput?.merge ? "tools.todoUpdateFailed" : "tools.todoCreateFailed",
  );

  switch (state) {
    case "input-streaming":
      return status === "streaming" ? (
        <ToolBlock
          key={toolCallId}
          icon={<ListTodo />}
          action={t("tools.creatingTodo")}
          isShimmer={true}
        />
      ) : null;

    case "input-available":
      return status === "streaming" ? (
        <ToolBlock
          key={toolCallId}
          icon={<ListTodo />}
          action={t(
            todoInput?.merge ? "tools.updatingTodo" : "tools.creatingTodo",
          )}
          target={t("tools.todoItemsCount", {
            count: todoInput?.todos?.length || 0,
          })}
          isShimmer={true}
        />
      ) : null;

    case "output-available": {
      const todoOutput = output as {
        result: string;
        counts: {
          completed: number;
          total: number;
        };
        currentTodos: Todo[];
      };

      return (
        <TodoBlock
          todos={todoOutput.currentTodos}
          inputTodos={todoInput?.todos}
          blockId={toolCallId}
          messageId={message.id}
        />
      );
    }

    case "output-error":
      return (
        <ToolBlock
          key={toolCallId}
          icon={<ListTodo />}
          action={isStoppedByUser ? stoppedTodoAction : failedTodoAction}
          target={
            todoInput?.todos?.length
              ? t("tools.todoItemsCount", { count: todoInput.todos.length })
              : undefined
          }
        />
      );

    default:
      return null;
  }
}, areTodoPropsEqual);
