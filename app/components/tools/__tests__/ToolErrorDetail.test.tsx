import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { ToolErrorDetail } from "../ToolErrorDetail";
import { createToolInputErrorContent } from "@/lib/chat/tool-error-display";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

describe("ToolErrorDetail", () => {
  it("explains the failure and next step without showing raw parameters", () => {
    const content = createToolInputErrorContent({
      toolType: "tool-create_vulnerability_report",
      toolCallId: "finding-call",
      errorText:
        'Invalid input for tool create_vulnerability_report: Value: {"cve":"private"}. Error message: [{"code":"invalid_format","path":["cve"],"message":"private"}]',
    });

    render(<ToolErrorDetail content={content} />);

    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.whatHappened")),
    ).toBeVisible();
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.whatToDoNext")),
    ).toBeVisible();
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.findingNotSavedTitle")),
    ).toBeVisible();
    expect(
      screen.getByText(
        translate(DEFAULT_LOCALE, "tools.findingValidationSummary"),
      ),
    ).toBeVisible();
    expect(screen.getByText("CVE")).toBeVisible();
    expect(
      screen.getByText(translate(DEFAULT_LOCALE, "tools.valInvalidFormat")),
    ).toBeVisible();
    expect(
      screen.getByText(
        translate(DEFAULT_LOCALE, "tools.validationPrivacyNote"),
      ),
    ).toBeVisible();
    expect(screen.queryByText(/Value:/)).not.toBeInTheDocument();
    expect(screen.queryByText("private")).not.toBeInTheDocument();
  });
});
