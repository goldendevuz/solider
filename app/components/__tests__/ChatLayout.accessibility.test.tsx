import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

let mockIsMobile = true;
let mockChatSidebarOpen = true;
let mockPathname = "/c/task-1";
let mockHistoryError = false;
const mockSetChatSidebarOpen = jest.fn();

jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: () => () => null,
}));
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));
jest.mock("@/hooks/use-mobile", () => ({
  useIsMobile: () => mockIsMobile,
}));
jest.mock("@/app/contexts/GlobalState", () => ({
  useGlobalState: () => ({
    chatSidebarOpen: mockChatSidebarOpen,
    setChatSidebarOpen: mockSetChatSidebarOpen,
  }),
}));
jest.mock("@/app/hooks/useChats", () => ({
  useChats: () => {
    if (mockHistoryError) throw new Error("History unavailable");
    return {
      results: [],
      status: "Exhausted",
      loadMore: jest.fn(),
    };
  },
}));
jest.mock("@/app/hooks/useProjects", () => ({
  useProjects: () => ({
    results: [],
    status: "Exhausted",
    loadMore: jest.fn(),
  }),
}));
jest.mock("../TopBar", () => ({
  TopBar: ({ onOpenHistory }: { onOpenHistory: () => void }) => (
    <header data-testid="top-bar">
      <button type="button" onClick={onOpenHistory}>
        Open history
      </button>
    </header>
  ),
}));
jest.mock("../Sidebar", () => ({
  __esModule: true,
  default: ({
    isMobileOverlay,
    onClose,
    projectListData,
  }: {
    isMobileOverlay?: boolean;
    onClose?: () => void;
    projectListData?: { results?: unknown[] };
  }) => (
    <div
      data-testid="main-sidebar"
      data-project-count={projectListData?.results?.length}
      data-overlay={isMobileOverlay ? "true" : "false"}
    >
      Task navigation
      {onClose ? (
        <button type="button" onClick={onClose}>
          Close task sidebar
        </button>
      ) : null}
    </div>
  ),
}));
jest.mock("@/lib/utils/settings-dialog", () => ({
  onOpenSettingsDialog: () => () => undefined,
}));

const { ChatLayout } =
  require("../ChatLayout") as typeof import("../ChatLayout");

describe("ChatLayout responsive accessibility", () => {
  beforeEach(() => {
    mockHistoryError = false;
    mockIsMobile = true;
    mockChatSidebarOpen = true;
    mockPathname = "/c/task-1";
    mockSetChatSidebarOpen.mockReset();
  });

  it("catches history subscription failures and can retry after recovery", () => {
    mockHistoryError = true;
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <ChatLayout>
          <div>Task content</div>
        </ChatLayout>,
      );
      expect(
        screen.getByText(
          translate(DEFAULT_LOCALE, "convexBoundary.somethingWrong"),
        ),
      ).toBeInTheDocument();
      expect(screen.queryByText("Task content")).not.toBeInTheDocument();
      mockHistoryError = false;
      fireEvent.click(
        screen.getByRole("button", {
          name: translate(DEFAULT_LOCALE, "convexBoundary.tryAgain"),
        }),
      );
      expect(screen.getByText("Task content")).toBeInTheDocument();
    } finally {
      log.mockRestore();
    }
  });

  it("gives the mobile task sidebar dialog an accessible name", () => {
    render(
      <ChatLayout>
        <main>Task content</main>
      </ChatLayout>,
    );

    expect(
      screen.getByRole("dialog", {
        name: translate(DEFAULT_LOCALE, "chatLayout.taskSidebarAria"),
      }),
    ).toHaveAttribute("aria-modal", "true");
  });

  it("passes the persistent empty project result into the mobile sidebar", () => {
    render(
      <ChatLayout>
        <main>Task content</main>
      </ChatLayout>,
    );

    expect(screen.getByTestId("main-sidebar")).toHaveAttribute(
      "data-project-count",
      "0",
    );
  });

  it("keeps history closed on desktop until the top bar opens it", () => {
    mockIsMobile = false;
    const name = translate(DEFAULT_LOCALE, "chatLayout.taskSidebarAria");

    render(
      <ChatLayout>
        <main>Task content</main>
      </ChatLayout>,
    );

    expect(screen.getByTestId("top-bar")).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open history" }));
    expect(screen.getByRole("dialog", { name })).toBeInTheDocument();
    expect(screen.getByTestId("main-sidebar")).toHaveAttribute(
      "data-overlay",
      "true",
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name })).toBeNull();
    expect(mockSetChatSidebarOpen).not.toHaveBeenCalled();
  });

  it("opens the mobile history through the shared sidebar state", () => {
    mockChatSidebarOpen = false;

    render(
      <ChatLayout>
        <main>Task content</main>
      </ChatLayout>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open history" }));
    expect(mockSetChatSidebarOpen).toHaveBeenCalledWith(true);
  });
});
