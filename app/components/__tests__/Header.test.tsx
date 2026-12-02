import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { translate } from "@/lib/i18n/translate";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";

const mockNavigateToAuth = jest.fn();

jest.mock("@workos-inc/authkit-nextjs/components", () => ({
  useAuth: () => ({ loading: false, user: null }),
}));

jest.mock("@/app/hooks/useTauri", () => ({
  navigateToAuth: mockNavigateToAuth,
}));

const Header = require("../Header")
  .default as typeof import("../Header").default;

const t = (key: Parameters<typeof translate>[1]) =>
  translate(DEFAULT_LOCALE, key);

describe("Header", () => {
  beforeEach(() => {
    mockNavigateToAuth.mockClear();
  });

  it("keeps auth actions in the header and navigation in the mobile menu", async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(screen.getByTestId("sign-in-button-mobile"));
    expect(mockNavigateToAuth).toHaveBeenCalledWith("/login");
    await user.click(screen.getByTestId("sign-up-button-mobile"));
    expect(mockNavigateToAuth).toHaveBeenCalledWith("/signup", {
      preferSignInForReturningUser: true,
    });

    await user.click(screen.getByRole("button", { name: t("header.openNav") }));

    const dialog = await screen.findByRole("dialog");
    const navigation = within(dialog).getByRole("navigation", {
      name: t("header.mobile"),
    });

    for (const [key, href] of [
      ["header.about", "/product"],
      ["header.trust", "/trust"],
    ] as const) {
      expect(
        within(navigation).getByRole("link", { name: t(key) }),
      ).toHaveAttribute("href", href);
    }

    // No pricing or download entries: Solider is free and web-only.
    expect(
      within(navigation).queryByRole("link", { name: /pricing|download/i }),
    ).not.toBeInTheDocument();

    // The header stays in place; the same button now closes the menu.
    expect(screen.getByTestId("sign-in-button-mobile")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: t("header.closeNav") }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("marks the current page and offers the language switcher", async () => {
    const user = userEvent.setup();
    render(<Header currentPath="/trust" />);

    await user.click(screen.getByRole("button", { name: t("header.openNav") }));

    const navigation = within(await screen.findByRole("dialog")).getByRole(
      "navigation",
      { name: t("header.mobile") },
    );
    expect(
      within(navigation).getByRole("link", { name: t("header.trust") }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(navigation).getByRole("link", { name: t("header.about") }),
    ).not.toHaveAttribute("aria-current");
    expect(
      screen.getAllByRole("button", { name: "Русский" }).length,
    ).toBeGreaterThan(0);
  });
});
