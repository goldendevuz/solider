import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { QueuedMessagesPanel } from "../QueuedMessagesPanel";
import type { QueuedMessage } from "@/types/chat";

const t = (
  key: Parameters<typeof translate>[1],
  params?: Record<string, string | number>,
) => translate(DEFAULT_LOCALE, key, params);

const messages: QueuedMessage[] = [
  {
    id: "message-1",
    text: "do ping now",
    timestamp: 1,
  },
  {
    id: "message-2",
    text: "then check the headers",
    timestamp: 2,
  },
];

describe("QueuedMessagesPanel", () => {
  it("shows a single queued message directly with compact steer actions", async () => {
    const onSendNow = jest.fn();
    const onDelete = jest.fn();
    const onQueueBehaviorChange = jest.fn();

    const { rerender } = render(
      <QueuedMessagesPanel
        messages={[messages[0]]}
        onSendNow={onSendNow}
        onEdit={jest.fn()}
        onEditingMessageChange={jest.fn()}
        onDelete={onDelete}
        isStreaming
        onQueueBehaviorChange={onQueueBehaviorChange}
      />,
    );

    expect(screen.getByText("do ping now")).toBeInTheDocument();
    expect(screen.queryByText("1 Queued")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Collapse queued messages" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: t("queuedMessages.steer") }));
    fireEvent.click(
      screen.getByRole("button", {
        name: t("queuedMessages.removeQueuedMessage", { text: "do ping now" }),
      }),
    );

    expect(onSendNow).toHaveBeenCalledWith("message-1");
    expect(onDelete).toHaveBeenCalledWith("message-1");
    expect(
      screen.getByRole("button", {
        name: t("queuedMessages.moreOptions", { text: "do ping now" }),
      }),
    ).toBeInTheDocument();

    fireEvent.keyDown(
      screen.getByRole("button", {
        name: t("queuedMessages.moreOptions", { text: "do ping now" }),
      }),
      { key: "Enter" },
    );
    fireEvent.click(
      await screen.findByRole("menuitem", {
        name: t("queuedMessages.turnOffQueueing"),
      }),
    );

    expect(onQueueBehaviorChange).toHaveBeenCalledWith("stop-and-send");

    rerender(
      <QueuedMessagesPanel
        messages={[messages[0]]}
        onSendNow={onSendNow}
        onEdit={jest.fn()}
        onEditingMessageChange={jest.fn()}
        onDelete={onDelete}
        isStreaming
        queueBehavior="stop-and-send"
        onQueueBehaviorChange={onQueueBehaviorChange}
      />,
    );

    fireEvent.keyDown(
      screen.getByRole("button", {
        name: t("queuedMessages.moreOptions", { text: "do ping now" }),
      }),
      { key: "Enter" },
    );
    expect(
      await screen.findByRole("menuitem", { name: t("queuedMessages.turnOnQueueing") }),
    ).toBeInTheDocument();
  });

  it("shows multiple queued messages as a flat list", () => {
    const onQueueBehaviorChange = jest.fn();

    render(
      <QueuedMessagesPanel
        messages={messages}
        onSendNow={jest.fn()}
        onEdit={jest.fn()}
        onEditingMessageChange={jest.fn()}
        onDelete={jest.fn()}
        isStreaming
        onQueueBehaviorChange={onQueueBehaviorChange}
      />,
    );

    expect(screen.queryByText("2 Queued")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: t("queuedMessages.steer") })).toHaveLength(2);
    expect(screen.getByText("do ping now")).toBeInTheDocument();
    expect(screen.getByText("then check the headers")).toBeInTheDocument();
    expect(
      screen.queryByText("When to send follow-ups"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Queue settings" }),
    ).not.toBeInTheDocument();
  });

  it("allows a stopped queued message to be sent immediately", () => {
    const onSendNow = jest.fn();

    render(
      <QueuedMessagesPanel
        messages={[messages[0]]}
        onSendNow={onSendNow}
        onEdit={jest.fn()}
        onEditingMessageChange={jest.fn()}
        onDelete={jest.fn()}
        isStreaming={false}
      />,
    );

    const steerButton = screen.getByRole("button", { name: t("queuedMessages.steer") });
    expect(steerButton).toBeEnabled();
    expect(steerButton).toHaveAttribute(
      "title",
      t("queuedMessages.sendNowTitle"),
    );

    fireEvent.click(steerButton);
    expect(onSendNow).toHaveBeenCalledWith("message-1");
  });

  it("edits a specific queued message from its menu", async () => {
    const onEdit = jest.fn();
    const onEditingMessageChange = jest.fn();

    render(
      <QueuedMessagesPanel
        messages={messages}
        onSendNow={jest.fn()}
        onEdit={onEdit}
        onEditingMessageChange={onEditingMessageChange}
        onDelete={jest.fn()}
        isStreaming
      />,
    );

    fireEvent.keyDown(
      screen.getByRole("button", {
        name: t("queuedMessages.moreOptions", { text: "do ping now" }),
      }),
      { key: "Enter" },
    );
    fireEvent.click(
      await screen.findByRole("menuitem", {
        name: t("queuedMessages.editMessage"),
      }),
    );

    expect(onEditingMessageChange).toHaveBeenCalledWith("message-1");

    const editor = screen.getByRole("textbox", {
      name: t("queuedMessages.editQueuedMessage"),
    });
    fireEvent.change(editor, { target: { value: "do ping carefully" } });
    fireEvent.click(
      screen.getByRole("button", { name: t("queuedMessages.save") }),
    );

    expect(onEdit).toHaveBeenCalledWith("message-1", "do ping carefully");
    expect(onEditingMessageChange).toHaveBeenLastCalledWith(null);
    expect(
      screen.queryByRole("button", { name: /Reorder queued message/ }),
    ).not.toBeInTheDocument();
  });
});

it("shows a held failure with explicit Retry and disables sends while checking", () => {
  const props = {
    onSendNow: jest.fn(),
    onEdit: jest.fn(),
    onEditingMessageChange: jest.fn(),
    onDelete: jest.fn(),
    isStreaming: false,
  };
  const { rerender } = render(
    <QueuedMessagesPanel
      {...props}
      messages={[{ ...messages[0], deliveryStatus: "failed" }]}
    />,
  );
  expect(screen.getByRole("status")).toHaveTextContent(
    t("queuedMessages.deliveryNotConfirmed"),
  );
  fireEvent.click(
    screen.getByRole("button", { name: t("queuedMessages.retry") }),
  );
  expect(props.onSendNow).toHaveBeenCalledWith(messages[0].id);
  rerender(
    <QueuedMessagesPanel
      {...props}
      messages={[{ ...messages[0], deliveryStatus: "sending" }]}
    />,
  );
  expect(screen.getByRole("button", { name: t("queuedMessages.steer") })).toBeDisabled();
});
