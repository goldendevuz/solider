import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const askLabel = translate(DEFAULT_LOCALE, "permissions.askLabel");
const askDesc = translate(DEFAULT_LOCALE, "permissions.askDesc");
const autoReviewLabel = translate(
  DEFAULT_LOCALE,
  "permissions.autoReviewLabel",
);
const autoReviewDesc = translate(DEFAULT_LOCALE, "permissions.autoReviewDesc");
const fullAccessLabel = translate(
  DEFAULT_LOCALE,
  "permissions.fullAccessLabel",
);
const fullAccessDesc = translate(DEFAULT_LOCALE, "permissions.fullAccessDesc");
const sheetTitle = translate(DEFAULT_LOCALE, "permissions.sheetTitle");

const setAgentPermissionMode = jest.fn();
const resolveAgentAutoReviewAvailability = jest.fn();
const captureAuthenticatedEvent = jest.fn();
let agentPermissionMode = "full_access";
let agentAutoReviewAvailable: boolean | null = true;
let mockIsMobile = false;

jest.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => mockIsMobile }));

jest.mock("@/app/contexts/GlobalState", () => ({
  useGlobalState: () => ({
    agentPermissionMode,
    setAgentPermissionMode,
  }),
}));

jest.mock("@/app/contexts/AgentAutoReviewAvailabilityContext", () => ({
  useAgentAutoReviewAvailability: () => ({
    agentAutoReviewAvailable,
    resolveAgentAutoReviewAvailability,
  }),
}));

jest.mock("@/lib/analytics/client", () => ({
  captureAuthenticatedEvent,
}));

const { AgentPermissionSelector } = jest.requireActual<
  typeof import("../AgentPermissionSelector")
>("../AgentPermissionSelector");

describe("AgentPermissionSelector", () => {
  beforeEach(() => {
    agentPermissionMode = "full_access";
    mockIsMobile = false;
    agentAutoReviewAvailable = true;
    setAgentPermissionMode.mockClear();
    resolveAgentAutoReviewAvailability.mockClear();
    captureAuthenticatedEvent.mockClear();
  });

  it("resolves availability when the selector is encountered", () => {
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    expect(resolveAgentAutoReviewAvailability).toHaveBeenCalledTimes(1);
  });

  it("keeps the trigger contents within constrained mobile toolbars", () => {
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    const trigger = screen.getByRole("button", { name: fullAccessLabel });
    expect(trigger).toHaveClass("max-w-full", "min-w-0", "shrink");
    expect(screen.getByText(fullAccessLabel)).toHaveClass(
      "min-w-0",
      "flex-1",
      "truncate",
    );
  });

  it("captures permission mode changes before updating the selection", () => {
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    fireEvent.click(screen.getByRole("button", { name: fullAccessLabel }));
    fireEvent.click(
      screen.getByRole("button", {
        name: `${askLabel} ${askDesc}`,
      }),
    );

    expect(captureAuthenticatedEvent).toHaveBeenCalledWith(
      "agent_permission_mode_changed",
      expect.objectContaining({
        mode: "agent",
        previous_agent_permission_mode: "full_access",
        agent_permission_mode: "ask_approval",
        surface: "chat_input",
        agent_permission_event_version: 1,
        $set: expect.objectContaining({
          agent_permission_mode: "ask_approval",
          last_agent_permission_mode_changed_at: expect.any(String),
        }),
      }),
    );
    expect(setAgentPermissionMode).toHaveBeenCalledWith("ask_approval");
  });

  it("reports each permission-mode transition from the currently selected mode", async () => {
    agentPermissionMode = "auto_review";
    const { rerender } = render(
      <AgentPermissionSelector analyticsSurface="chat_input" />,
    );

    fireEvent.click(
      await screen.findByRole("button", { name: autoReviewLabel }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: `${askLabel} ${askDesc}`,
      }),
    );
    expect(captureAuthenticatedEvent).toHaveBeenLastCalledWith(
      "agent_permission_mode_changed",
      expect.objectContaining({
        previous_agent_permission_mode: "auto_review",
        agent_permission_mode: "ask_approval",
      }),
    );

    agentPermissionMode = "ask_approval";
    rerender(<AgentPermissionSelector analyticsSurface="chat_input" />);
    fireEvent.click(screen.getByRole("button", { name: askLabel }));
    fireEvent.click(
      screen.getByRole("button", {
        name: `${fullAccessLabel} ${fullAccessDesc}`,
      }),
    );
    expect(captureAuthenticatedEvent).toHaveBeenLastCalledWith(
      "agent_permission_mode_changed",
      expect.objectContaining({
        previous_agent_permission_mode: "ask_approval",
        agent_permission_mode: "full_access",
      }),
    );
  });

  it("offers Approve for me only for a server flag assignment", async () => {
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    fireEvent.click(screen.getByRole("button", { name: fullAccessLabel }));
    expect(
      await screen.findByRole("button", {
        name: `${autoReviewLabel} ${autoReviewDesc}`,
      }),
    ).toBeInTheDocument();
  });

  it("fails closed and hides Approve for me when the flag is unavailable", () => {
    agentAutoReviewAvailable = false;
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    fireEvent.click(screen.getByRole("button", { name: fullAccessLabel }));
    expect(screen.queryByText(autoReviewLabel)).not.toBeInTheDocument();
    expect(screen.getAllByText(fullAccessLabel)).not.toHaveLength(0);
  });

  it("keeps the selected Auto review label stable while availability resolves", () => {
    agentPermissionMode = "auto_review";
    agentAutoReviewAvailable = null;

    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    expect(
      screen.getByRole("button", { name: autoReviewLabel }),
    ).toBeInTheDocument();
    expect(setAgentPermissionMode).not.toHaveBeenCalled();
  });

  it("falls back to Ask for approval after availability resolves false", () => {
    agentPermissionMode = "auto_review";
    agentAutoReviewAvailable = false;

    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    expect(
      screen.getByRole("button", { name: askLabel }),
    ).toBeInTheDocument();
    expect(setAgentPermissionMode).toHaveBeenCalledWith("ask_approval");
  });

  it("opens an accessible mobile sheet and closes after selecting a permission", () => {
    mockIsMobile = true;
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);

    fireEvent.click(screen.getByRole("button", { name: fullAccessLabel }));
    expect(
      screen.getByRole("dialog", {
        name: sheetTitle,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: `${fullAccessLabel} ${fullAccessDesc}` }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(
      screen.getByRole("button", { name: `${askLabel} ${askDesc}` }),
    );
    expect(setAgentPermissionMode).toHaveBeenCalledWith("ask_approval");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("preserves the availability gate in the mobile sheet", () => {
    mockIsMobile = true;
    agentAutoReviewAvailable = false;
    render(<AgentPermissionSelector analyticsSurface="chat_input" />);
    fireEvent.click(screen.getByRole("button", { name: fullAccessLabel }));
    expect(screen.queryByText(autoReviewLabel)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: `${askLabel} ${askDesc}` }),
    ).toBeInTheDocument();
  });
});
