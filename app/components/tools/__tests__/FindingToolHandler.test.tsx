import "@testing-library/jest-dom";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { resetMockConvexQueries, setMockQueryResult } from "convex/react";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const mockOpenInSidebar = jest.fn();
const mockHandleKeyDown = jest.fn();
const mockCapture = jest.fn();
const mockSidebarContent = jest.fn();

jest.mock("@/app/hooks/useToolSidebar", () => ({
  useToolSidebar: ({ content }: any) => {
    mockSidebarContent(content);
    return {
      handleOpenInSidebar: mockOpenInSidebar,
      handleKeyDown: mockHandleKeyDown,
      isSidebarActive: false,
    };
  },
}));

jest.mock("@/lib/analytics/client", () => ({
  captureAuthenticatedEvent: mockCapture,
}));

const { FindingToolHandler } =
  require("../FindingToolHandler") as typeof import("../FindingToolHandler");

const successPart = {
  toolCallId: "tool-1",
  state: "output-available",
  input: { title: "Confirmed IDOR", target: "app.example.test" },
  output: {
    success: true,
    finding_id: "finding-1",
    title: "Confirmed IDOR",
    target: "app.example.test",
    endpoint: "/api/invoices/other",
    severity: "high",
    cvss_score: 7.1,
  },
};

describe("FindingToolHandler", () => {
  beforeEach(() => {
    resetMockConvexQueries();
    jest.clearAllMocks();
  });

  it("renders streaming input and available input states", () => {
    const { rerender } = render(
      <FindingToolHandler
        status="streaming"
        part={{ toolCallId: "tool-1", state: "input-streaming" }}
      />,
    );
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.preparingVulnReport")),
    ).toBeVisible();

    rerender(
      <FindingToolHandler
        status="streaming"
        part={{
          toolCallId: "tool-1",
          state: "input-available",
          input: { title: "Confirmed IDOR" },
        }}
      />,
    );
    expect(
      screen.getByText(
        translate(DEFAULT_LOCALE, "tools.savingConfirmedFinding"),
      ),
    ).toBeVisible();
    expect(screen.getByText("Confirmed IDOR")).toBeVisible();
  });

  it("renders a saved card, preserves it across remount, and opens on click", () => {
    setMockQueryResult(undefined);
    const first = render(
      <FindingToolHandler status="ready" part={successPart} />,
    );
    expect(screen.getByText("Confirmed IDOR")).toBeVisible();
    expect(screen.getByText("/api/invoices/other")).toBeVisible();
    expect(
      screen.getByText(
        new RegExp(
          `${translate(DEFAULT_LOCALE, "findings.severities.high")} · 7\\.1`,
          "i",
        ),
      ),
    ).toBeVisible();

    fireEvent.click(
      screen.getByRole("button", {
        name: translate(DEFAULT_LOCALE, "findings.openFindingAria", {
          title: "Confirmed IDOR",
        }),
      }),
    );
    expect(mockOpenInSidebar).toHaveBeenCalledTimes(1);
    expect(mockCapture).toHaveBeenCalledWith("finding_viewed", {
      surface: "inline_card",
    });

    first.unmount();
    render(<FindingToolHandler status="ready" part={successPart} />);
    expect(screen.getByText("Confirmed IDOR")).toBeVisible();
  });

  it.each(["validation", "general"])(
    "shows safe, expandable details for %s failures",
    (error) => {
      render(
        <FindingToolHandler
          status="ready"
          part={{
            toolCallId: "tool-1",
            state: "output-available",
            output: { success: false, error, message: "Private raw error" },
          }}
        />,
      );
      expect(
        screen.getByText(
          translate(DEFAULT_LOCALE, "tools.findingNotSavedAction"),
        ),
      ).toBeVisible();
      expect(
        screen.getByText(translate(DEFAULT_LOCALE, "tools.viewDetails")),
      ).toBeVisible();
      expect(screen.queryByText("Private raw error")).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: translate(DEFAULT_LOCALE, "tools.openErrorDetailsAria", {
            toolName: translate(
              DEFAULT_LOCALE,
              "tools.toolNameVulnerabilityReport",
            ).toLowerCase(),
          }),
        }),
      );
      expect(mockOpenInSidebar).toHaveBeenCalledTimes(1);

      fireEvent.keyDown(
        screen.getByRole("button", {
          name: translate(DEFAULT_LOCALE, "tools.openErrorDetailsAria", {
            toolName: translate(
              DEFAULT_LOCALE,
              "tools.toolNameVulnerabilityReport",
            ).toLowerCase(),
          }),
        }),
        { key: "Escape" },
      );
      expect(mockHandleKeyDown).toHaveBeenCalledTimes(1);
    },
  );

  it("links a duplicate to the existing finding without showing an error", () => {
    render(
      <FindingToolHandler
        status="ready"
        part={{
          toolCallId: "tool-1",
          state: "output-available",
          output: {
            success: false,
            error: "duplicate",
            duplicate_of: "existing-finding",
            message: "Already saved in this chat",
          },
        }}
      />,
    );
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.alreadyReported")),
    ).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: translate(DEFAULT_LOCALE, "tools.openExistingFinding"),
      }),
    ).toHaveAttribute("href", "/findings?finding=existing-finding");
    expect(
      screen.queryByText("Already saved in this chat"),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps legacy duplicate responses without an ID informational", () => {
    render(
      <FindingToolHandler
        status="ready"
        part={{
          state: "output-available",
          output: { success: false, error: "duplicate" },
        }}
      />,
    );
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.alreadyReported")),
    ).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("opens actionable evidence details without leaking the raw path or payload", () => {
    render(
      <FindingToolHandler
        status="ready"
        part={{
          toolCallId: "tool-evidence",
          state: "output-available",
          output: {
            success: false,
            error: "validation",
            validation_kind: "evidence",
            message: "Private capture missing: /private/customer/request.http",
          },
        }}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: translate(DEFAULT_LOCALE, "tools.openErrorDetailsAria", {
          toolName: translate(
            DEFAULT_LOCALE,
            "tools.toolNameVulnerabilityReport",
          ).toLowerCase(),
        }),
      }),
    );
    const content = mockSidebarContent.mock.calls.at(-1)?.[0] as any;
    expect(content.summary).toBe(
      translate(DEFAULT_LOCALE, "tools.findingEvidenceSummary"),
    );
    expect(content.nextStep).toBe(
      translate(DEFAULT_LOCALE, "tools.findingEvidenceNextStep"),
    );
    expect(JSON.stringify(content)).not.toMatch(
      /private|customer|request\.http/,
    );
    expect(mockOpenInSidebar).toHaveBeenCalledTimes(1);
  });

  it("never exposes framework validation payloads inline", () => {
    const rawError =
      'Invalid input for tool create_vulnerability_report: Type validation failed: Value: {"poc_script_code":"private exploit"}';
    render(
      <FindingToolHandler
        status="ready"
        part={{
          toolCallId: "tool-1",
          state: "output-error",
          errorText: rawError,
        }}
      />,
    );
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.findingNotSavedAction")),
    ).toBeVisible();
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.viewDetails")),
    ).toBeVisible();
    expect(screen.queryByText(rawError)).not.toBeInTheDocument();
    expect(screen.queryByText(/private exploit/i)).not.toBeInTheDocument();
  });

  it("reactively replaces a card with the deleted state", () => {
    setMockQueryResult(undefined);
    const { rerender } = render(
      <FindingToolHandler status="ready" part={successPart} />,
    );
    expect(screen.getByText("Confirmed IDOR")).toBeVisible();

    setMockQueryResult(null);
    rerender(<FindingToolHandler status="ready" part={{ ...successPart }} />);
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.findingDeleted")),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", {
        name: translate(DEFAULT_LOCALE, "findings.openFindingAria", {
          title: "Confirmed IDOR",
        }),
      }),
    ).not.toBeInTheDocument();
  });
});

it("keeps the saved card and surrounding chat visible when its live query fails", () => {
  setMockQueryResult(new Error("Function execution timed out"));
  const { rerender } = render(
    <div>
      <p>Completed chat remains visible</p>
      <FindingToolHandler part={successPart} status="ready" />
    </div>,
  );
  expect(screen.getByText("Completed chat remains visible")).toBeVisible();
  expect(screen.getByText("Confirmed IDOR")).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent(
    translate(DEFAULT_LOCALE, "tools.findingTempUnavailable"),
  );
  expect(
    screen.queryByText(translate(DEFAULT_LOCALE, "tools.findingDeleted")),
  ).not.toBeInTheDocument();

  setMockQueryResult({ title: "Updated saved finding", severity: "high" });
  rerender(<FindingToolHandler part={successPart} status="ready" />);
  expect(screen.getByText("Updated saved finding")).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  resetMockConvexQueries();
});
