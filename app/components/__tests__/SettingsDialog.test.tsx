import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

let mockLocalConnections: Array<{ connectionId: string }> = [];

jest.mock("@/hooks/use-mobile", () => ({
  useIsMobile: () => false,
}));

jest.mock("@/app/contexts/GlobalState", () => ({
  useGlobalState: () => ({
    subscription: "free",
    localConnections: mockLocalConnections,
  }),
}));

jest.mock("@/app/components/ManageNotesDialog", () => ({
  ManageNotesDialog: () => null,
}));

jest.mock("@/app/components/CustomizeHackerAIDialog", () => ({
  CustomizeHackerAIDialog: () => null,
}));

jest.mock("@/app/components/PersonalizationTab", () => ({
  PersonalizationTab: () => <div data-testid="personalization-tab" />,
}));

jest.mock("@/app/components/AccountTab", () => ({
  AccountTab: () => <div data-testid="account-tab" />,
}));

jest.mock("@/app/components/DataControlsTab", () => ({
  DataControlsTab: () => <div data-testid="data-controls-tab" />,
}));

jest.mock("@/app/components/AgentsTab", () => ({
  AgentsTab: () => <div data-testid="agents-tab" />,
}));

jest.mock("@/app/components/RemoteControlTab", () => ({
  RemoteControlTab: () => <div data-testid="remote-control-tab" />,
}));

jest.mock("@/app/components/SecurityTab", () => ({
  SecurityTab: () => <div data-testid="security-tab" />,
}));

const { SettingsDialog } = jest.requireActual<
  typeof import("../SettingsDialog")
>("../SettingsDialog");

describe("SettingsDialog", () => {
  beforeEach(() => {
    mockLocalConnections = [];
  });

  it("hides the Remote Control tab when local connections are absent and releases are disabled", () => {
    render(
      <SettingsDialog
        open={true}
        onOpenChange={jest.fn()}
        initialTab="Remote Control"
      />,
    );

    expect(
      screen.queryByRole("button", {
        name: translate(DEFAULT_LOCALE, "settingsDialog.tabRemoteControl"),
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("remote-control-tab")).not.toBeInTheDocument();
    expect(screen.getByTestId("personalization-tab")).toBeInTheDocument();
  });

  it("shows the Remote Control tab when an active local connection already exists", () => {
    mockLocalConnections = [{ connectionId: "conn-1" }];

    render(
      <SettingsDialog
        open={true}
        onOpenChange={jest.fn()}
        initialTab="Remote Control"
      />,
    );

    expect(
      screen.getByRole("button", {
        name: translate(DEFAULT_LOCALE, "settingsDialog.tabRemoteControl"),
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("remote-control-tab")).toBeInTheDocument();
  });
});
