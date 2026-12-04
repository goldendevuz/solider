import { render, screen } from "@testing-library/react";
import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import type { CSSProperties, ReactNode } from "react";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const t = (key: string, params?: Record<string, string | number>) =>
  translate(DEFAULT_LOCALE, key, params);

const mockGetAccessToken = jest.fn<() => Promise<string | undefined>>();
let mockWidgetAuthToken: (() => Promise<string>) | undefined;

jest.mock("@workos-inc/authkit-nextjs/components", () => ({
  useAccessToken: () => ({ getAccessToken: mockGetAccessToken }),
}));

jest.mock("@workos-inc/widgets/workos-widgets", () => ({
  WorkOsWidgets: ({
    children,
    className,
    style,
    theme,
  }: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    theme?: {
      appearance?: string;
      grayColor?: string;
      panelBackground?: string;
    };
  }) => (
    <div
      className={className}
      data-appearance={theme?.appearance}
      data-gray-color={theme?.grayColor}
      data-panel-background={theme?.panelBackground}
      data-testid="workos-widgets-provider"
      style={style}
    >
      {children}
    </div>
  ),
}));

jest.mock("@workos-inc/widgets/user-security", () => ({
  UserSecurity: ({ authToken }: { authToken: () => Promise<string> }) => {
    mockWidgetAuthToken = authToken;
    return <div data-testid="workos-user-security-widget" />;
  },
}));

describe("SecurityTab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockWidgetAuthToken = undefined;
    mockGetAccessToken.mockResolvedValue("access-token");
  });

  it("renders WorkOS User Security with a current access-token provider", async () => {
    const { SecurityTab } = await import("../SecurityTab");
    render(<SecurityTab />);

    expect(screen.getByTestId("workos-widgets-provider")).toBeInTheDocument();
    expect(screen.getByTestId("workos-widgets-provider")).toHaveStyle(
      "block-size: auto; min-block-size: auto",
    );
    expect(screen.getByTestId("workos-widgets-provider")).toHaveClass(
      "hackerai-security-widget",
    );
    expect(screen.getByTestId("workos-widgets-provider")).toHaveAttribute(
      "data-appearance",
      "inherit",
    );
    expect(screen.getByTestId("workos-widgets-provider")).toHaveAttribute(
      "data-gray-color",
      "gray",
    );
    expect(screen.getByTestId("workos-widgets-provider")).toHaveAttribute(
      "data-panel-background",
      "solid",
    );
    expect(
      screen.getByTestId("workos-user-security-widget"),
    ).toBeInTheDocument();
    expect(mockWidgetAuthToken).toBeDefined();
    await expect(mockWidgetAuthToken?.()).resolves.toBe("access-token");
    expect(mockGetAccessToken).toHaveBeenCalledTimes(1);
  });

  it("rejects widget requests when the session has no access token", async () => {
    mockGetAccessToken.mockResolvedValue(undefined);
    const { SecurityTab } = await import("../SecurityTab");
    render(<SecurityTab />);

    expect(mockWidgetAuthToken).toBeDefined();
    await expect(mockWidgetAuthToken?.()).rejects.toThrow(
      t("securityTab.unableToLoad"),
    );
  });

  it("keeps both session logout actions in a shared card", async () => {
    const { SecurityTab } = await import("../SecurityTab");
    render(<SecurityTab />);

    expect(screen.getByTestId("security-session-actions")).toHaveClass(
      "rounded-lg",
      "border",
    );
    expect(
      screen.getByText(t("securityTab.logOutDeviceTitle")),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("securityTab.logOutDeviceButton") }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(t("securityTab.logOutAllTitle")),
    ).toBeInTheDocument();
    expect(
      screen.getByText(t("securityTab.logOutAllDescription")),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: t("securityTab.logOutAllButton") }),
    ).toBeInTheDocument();
  });
});
