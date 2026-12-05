import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { I18nProvider } from "@/app/contexts/I18nContext";

jest.mock("../../contexts/GlobalState", () => ({
  useGlobalState: () => ({ initializeNewChat: jest.fn() }),
}));
jest.mock("@workos-inc/authkit-nextjs/components", () => ({
  useAuth: () => ({ user: null }),
}));
jest.mock("../DeleteAccountDialog", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("../MemoizedMarkdown", () => ({
  MemoizedMarkdown: ({ content }: { content: string }) => <p>{content}</p>,
}));

import { RateLimitWarning } from "../RateLimitWarning";
import { BudgetExhaustedNotice } from "../BudgetExhaustedNotice";
import { AccountTab } from "../AccountTab";
import { MessageErrorState } from "../MessageErrorState";
import { ChatSDKError } from "@/lib/errors";
import { translate } from "@/lib/i18n/translate";

const withLocale = (
  ui: React.ReactElement,
  locale: "uz" | "ru" | "en" = "en",
) => render(<I18nProvider initialLocale={locale}>{ui}</I18nProvider>);

const BILLING_WORDS =
  /upgrade|pricing|credit|subscribe|\$\d|to‘lov|тариф|оплат/i;

describe("non-profit surfaces never sell anything", () => {
  it("RateLimitWarning: reached limit has no CTA buttons", () => {
    withLocale(
      <RateLimitWarning
        onDismiss={() => {}}
        data={{
          warningType: "sliding-window",
          remaining: 0,
          resetTime: new Date(Date.now() + 3 * 3600_000),
          mode: "ask",
          subscription: "free",
        }}
      />,
    );
    const box = screen.getByTestId("rate-limit-warning");
    expect(box.textContent).not.toMatch(BILLING_WORDS);
    expect(screen.getAllByRole("button")).toHaveLength(1); // faqat yopish
  });

  it("RateLimitWarning is localized", () => {
    withLocale(
      <RateLimitWarning
        onDismiss={() => {}}
        data={{
          warningType: "sliding-window",
          remaining: 3,
          resetTime: new Date(Date.now() + 3600_000),
          mode: "ask",
          subscription: "free",
        }}
      />,
      "uz",
    );
    expect(screen.getByTestId("rate-limit-warning").textContent).toContain(
      "3 ta so‘rov",
    );
  });

  it("BudgetExhaustedNotice offers retry only", () => {
    const onContinue = jest.fn();
    withLocale(<BudgetExhaustedNotice onContinue={onContinue} />);
    expect(
      screen.getByTestId("budget-exhausted-notice").textContent,
    ).not.toMatch(BILLING_WORDS);
    fireEvent.click(screen.getByRole("button"));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("AccountTab shows language and delete, no plan management", () => {
    withLocale(<AccountTab />);
    expect(screen.getByTestId("delete-account-button")).toBeTruthy();
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(document.body.textContent).not.toMatch(
      /upgrade|cancel|renew|billing/i,
    );
  });

  it("MessageErrorState: plain error gets a retry button", () => {
    const onRetry = jest.fn();
    withLocale(
      <MessageErrorState error={new Error("boom")} onRetry={onRetry} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
    expect(document.body.textContent).not.toMatch(BILLING_WORDS);
  });

  it("MessageErrorState translates rate-limit and ChatSDKError code errors without billing copy", () => {
    withLocale(
      <MessageErrorState
        error={
          new ChatSDKError(
            "rate_limit:chat",
            "You've used all your daily requests. Daily requests reset at midnight UTC.",
          )
        }
        onRetry={jest.fn()}
      />,
      "uz",
    );
    expect(document.body.textContent).toContain(
      translate("uz", "errors.rateLimit.dailyRequestsExhausted"),
    );
    expect(document.body.textContent).not.toMatch(BILLING_WORDS);
  });
});
