import "@testing-library/jest-dom";
import { describe, it, expect } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { SharedMessages } from "../SharedMessages";
import { SharedChatProvider } from "../SharedChatContext";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

// Wrapper component to provide context
const renderWithContext = (ui: React.ReactElement) => {
  return render(<SharedChatProvider>{ui}</SharedChatProvider>);
};

describe("SharedMessages", () => {
  const mockShareDate = Date.now();

  describe("Empty State", () => {
    it("should show empty message when no messages provided", () => {
      renderWithContext(
        <SharedMessages messages={[]} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.sharedEmpty")),
      ).toBeInTheDocument();
    });
  });

  describe("Shared Conversation Notice", () => {
    it("should display shared conversation notice", () => {
      const messages = [
        {
          id: "1",
          role: "user" as const,
          parts: [{ type: "text", text: "Hello" }],
          update_time: mockShareDate - 1000,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.sharedNotice")),
      ).toBeInTheDocument();
    });
  });

  describe("Text Messages", () => {
    it("should render multiple messages", () => {
      const messages = [
        {
          id: "1",
          role: "user" as const,
          parts: [{ type: "text", text: "First message" }],
          update_time: mockShareDate - 2000,
        },
        {
          id: "2",
          role: "assistant" as const,
          parts: [{ type: "text", text: "Second message" }],
          update_time: mockShareDate - 1000,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(screen.getByText("First message")).toBeInTheDocument();
      expect(screen.getByText("Second message")).toBeInTheDocument();
    });
  });

  describe("File and Image Placeholders", () => {
    it("should show placeholder for uploaded file", () => {
      const messages = [
        {
          id: "1",
          role: "user" as const,
          parts: [{ type: "file", placeholder: true }],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.uploadedFile")),
      ).toBeInTheDocument();
    });

    it("should show placeholder for uploaded image", () => {
      const messages = [
        {
          id: "1",
          role: "user" as const,
          parts: [{ type: "image", placeholder: true }],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.uploadedImage")),
      ).toBeInTheDocument();
    });
  });

  describe("Tool Execution - Terminal Commands", () => {
    it("should render terminal command tool block", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-run_terminal_cmd",
              state: "output-available",
              input: { command: "ls -la" },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.shellExecuted")),
      ).toBeInTheDocument();
      expect(screen.getByText("ls -la")).toBeInTheDocument();
    });

    it("should target only successfully shared files when a terminal file upload partially fails", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-get_terminal_files",
              state: "output-available",
              input: {
                brief: "Deliver both packages",
                files: ["/home/user/server.zip", "/home/user/client.zip"],
              },
              output: {
                result: "Partially provided 1 of 2 file(s)",
                files: [{ path: "/home/user/server.zip" }],
                failedFiles: [
                  { path: "/home/user/client.zip", reason: "upload failed" },
                ],
              },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );

      expect(
        screen.getByText(
          translate(DEFAULT_LOCALE, "tools.sharedPartialFiles", {
            count: 1,
            total: 2,
          }),
        ),
      ).toBeInTheDocument();
      expect(screen.getByText("server.zip")).toBeInTheDocument();
      expect(screen.queryByText("client.zip")).not.toBeInTheDocument();
    });
  });

  describe("Tool Execution - File Operations", () => {
    it("should render read file operation", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-read_file",
              state: "output-available",
              input: { file_path: "/path/to/file.txt" },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.read")),
      ).toBeInTheDocument();
      expect(screen.getByText("/path/to/file.txt")).toBeInTheDocument();
    });

    it("should render write file operation", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-write_file",
              state: "output-available",
              input: { file_path: "/path/to/new-file.js" },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.wrote")),
      ).toBeInTheDocument();
      expect(screen.getByText("/path/to/new-file.js")).toBeInTheDocument();
    });

    it("should render edit file operation", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-search_replace",
              state: "output-available",
              input: { file_path: "/path/to/edited.ts" },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.successfullyEdited")),
      ).toBeInTheDocument();
      expect(screen.getByText("/path/to/edited.ts")).toBeInTheDocument();
    });
  });

  describe("Tool Execution - Web Search", () => {
    it("should render web search tool block", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-web_search",
              state: "output-available",
              input: { query: "best practices for testing" },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.searchedWeb")),
      ).toBeInTheDocument();
      expect(
        screen.getByText("best practices for testing"),
      ).toBeInTheDocument();
    });

    it("falls back to the legacy query when queries is not an array", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-web_search",
              state: "output-available",
              input: {
                queries: { 0: "unexpected", length: 1 },
                query: "fallback shared query",
              },
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.searchedWeb")),
      ).toBeInTheDocument();
      expect(screen.getByText("fallback shared query")).toBeInTheDocument();
    });
  });

  describe("Tool Execution - Todo", () => {
    it("should render todo update tool block", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            {
              type: "tool-todo_write",
              state: "output-available",
            },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.updatedTodos")),
      ).toBeInTheDocument();
    });
  });

  // Message count summary moved to SharedChatView footer

  describe("Complex Message Parts", () => {
    it("should render message with multiple parts", () => {
      const messages = [
        {
          id: "1",
          role: "assistant" as const,
          parts: [
            { type: "text", text: "I'll help you with that." },
            {
              type: "tool-read_file",
              state: "output-available",
              input: { file_path: "/test.js" },
            },
            { type: "text", text: "Here's what I found." },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(screen.getByText("I'll help you with that.")).toBeInTheDocument();
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.read")),
      ).toBeInTheDocument();
      expect(screen.getByText("Here's what I found.")).toBeInTheDocument();
    });

    it("should handle messages with text and file placeholders", () => {
      const messages = [
        {
          id: "1",
          role: "user" as const,
          parts: [
            { type: "text", text: "Here's the document you requested" },
            { type: "file", placeholder: true },
          ],
          update_time: mockShareDate,
        },
      ];

      renderWithContext(
        <SharedMessages messages={messages} shareDate={mockShareDate} />,
      );
      expect(
        screen.getByText("Here's the document you requested"),
      ).toBeInTheDocument();
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.uploadedFile")),
      ).toBeInTheDocument();
    });
  });
});
