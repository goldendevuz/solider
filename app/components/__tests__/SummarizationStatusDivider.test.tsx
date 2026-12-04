import "@testing-library/jest-dom";
import { act, render, screen } from "@testing-library/react";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { SummarizationStatusDivider } from "../SummarizationStatusDivider";

const t = (
  key: Parameters<typeof translate>[1],
  params?: Record<string, string | number>,
) => translate(DEFAULT_LOCALE, key, params);

describe("SummarizationStatusDivider", () => {
  afterEach(() => jest.useRealTimers());

  it("reveals details after five seconds and a single reassuring line after thirty", () => {
    jest.useFakeTimers();
    render(
      <SummarizationStatusDivider status="started" startedAt={Date.now()} />,
    );
    expect(screen.getByText(t("summarization.startedDefault"))).toBeVisible();
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.slowHint")),
    ).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(4999));
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.slowHint")),
    ).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1));
    expect(
      screen.getByText(t("summarization.secondsShort", { seconds: 5 })),
    ).toBeVisible();
    expect(screen.getByText(t("summarization.slowHint"))).toBeVisible();
    act(() => jest.advanceTimersByTime(24_000));
    expect(
      screen.queryByText(t("summarization.slowLabel")),
    ).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText(t("summarization.slowLabel"))).toBeVisible();
    expect(screen.queryByText(/stop the task/)).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.slowHint")),
    ).not.toBeInTheDocument();
  });

  it("never reveals delayed details when compaction finishes quickly", () => {
    jest.useFakeTimers();
    const { rerender } = render(
      <SummarizationStatusDivider status="started" startedAt={Date.now()} />,
    );
    act(() => jest.advanceTimersByTime(3000));
    rerender(<SummarizationStatusDivider status="completed" />);
    act(() => jest.advanceTimersByTime(30_000));
    expect(screen.getByText(t("summarization.completedDefault"))).toBeVisible();
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.slowHint")),
    ).not.toBeInTheDocument();
    expect(jest.getTimerCount()).toBe(0);
  });

  it("keeps elapsed time through retry updates and cleans up on completion", () => {
    jest.useFakeTimers();
    const startedAt = Date.now();
    const { rerender } = render(
      <SummarizationStatusDivider status="started" startedAt={startedAt} />,
    );
    act(() => jest.advanceTimersByTime(29_000));
    expect(
      screen.getByText(t("summarization.secondsShort", { seconds: 29 })),
    ).toBeVisible();
    rerender(
      <SummarizationStatusDivider
        status="started"
        startedAt={startedAt}
        message="Retrying preparation…"
      />,
    );
    expect(screen.getByText("Retrying preparation…")).toBeVisible();
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText(t("summarization.slowLabel"))).toBeVisible();
    rerender(<SummarizationStatusDivider status="completed" />);
    expect(
      screen.queryByText(t("summarization.slowLabel")),
    ).not.toBeInTheDocument();
    expect(jest.getTimerCount()).toBe(0);
  });

  it("restores elapsed time after remount and resets for a new compaction", () => {
    jest.useFakeTimers();
    const { rerender, unmount } = render(
      <SummarizationStatusDivider
        status="started"
        startedAt={Date.now() - 45_000}
      />,
    );
    expect(screen.getByText(t("summarization.slowLabel"))).toBeVisible();
    rerender(
      <SummarizationStatusDivider status="started" startedAt={Date.now()} />,
    );
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.slowHint")),
    ).not.toBeInTheDocument();
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });

  it("shows a failure without a success icon or active timer", () => {
    jest.useFakeTimers();
    const { rerender } = render(
      <SummarizationStatusDivider status="started" startedAt={Date.now()} />,
    );
    act(() => jest.advanceTimersByTime(5000));
    rerender(<SummarizationStatusDivider status="failed" />);
    expect(screen.getByText(t("summarization.failedDefault"))).toBeVisible();
    expect(screen.getByTestId("summarization-status")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    expect(
      screen.queryByLabelText(t("summarization.timeSpentAria")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(t("summarization.completedDefault")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("summarization-status-icon"),
    ).not.toBeInTheDocument();
    expect(jest.getTimerCount()).toBe(0);
  });
  it("renders completed compaction as a left-aligned icon and label without divider lines", () => {
    render(<SummarizationStatusDivider status="completed" />);

    const status = screen.getByTestId("summarization-status");
    const icon = screen.getByTestId("summarization-status-icon");

    expect(status).toHaveClass("w-full", "items-center", "gap-2");
    expect(status).not.toHaveClass("my-4");
    expect(status).not.toHaveClass("justify-center");
    expect(status.querySelector(".bg-border")).not.toBeInTheDocument();
    expect(icon).toHaveClass("lucide-notebook-text");
    expect(screen.getByText(t("summarization.completedDefault"))).toBeVisible();
  });

  it("keeps the active compaction message left-aligned and live", () => {
    render(<SummarizationStatusDivider status="started" />);

    const status = screen.getByTestId("summarization-status");

    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText(t("summarization.startedDefault"))).toBeVisible();
    expect(
      screen.queryByTestId("summarization-status-icon"),
    ).not.toBeInTheDocument();
  });
});
