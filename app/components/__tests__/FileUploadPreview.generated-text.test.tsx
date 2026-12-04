import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, jest, afterEach } from "@jest/globals";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { FileUploadPreview } from "../FileUploadPreview";
import type { UploadedFileState } from "@/types/file";

const t = (
  key: Parameters<typeof translate>[1],
  params?: Record<string, string | number>,
) => translate(DEFAULT_LOCALE, key, params);

const createGeneratedTextUpload = (
  content: string,
  id = "paste_1",
  name = "Pasted text.txt",
): UploadedFileState => ({
  file: new File([content], name, { type: "text/plain" }),
  uploading: false,
  uploaded: true,
  storage: "s3",
  fileId: `file_${id}`,
  url: "https://s3.example/download",
  tokens: 10,
  generatedTextAttachment: {
    id,
    content,
  },
});

describe("FileUploadPreview generated pasted text attachments", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("offers retry for recoverable ordinary uploads and disables it during removal", async () => {
    const onRetryFile = jest.fn();
    let finish!: () => void;
    const failed: UploadedFileState = {
      file: new File(["attachment"], "report.txt", { type: "text/plain" }),
      uploading: false,
      uploaded: false,
      error: "Connection interrupted",
      retryable: true,
    };
    const { rerender } = render(
      <FileUploadPreview
        uploadedFiles={[failed]}
        onRemoveFile={() =>
          new Promise<void>((resolve) => {
            finish = resolve;
          })
        }
        onRetryFile={onRetryFile}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: t("fileUpload.retryAria", { name: "report.txt" }) }),
    );
    expect(onRetryFile).toHaveBeenCalledWith(0);
    fireEvent.click(screen.getByRole("button", { name: t("fileUpload.removeFileAria") }));
    expect(
      screen.getByRole("button", { name: t("fileUpload.retryAria", { name: "report.txt" }) }),
    ).toBeDisabled();
    await act(async () => finish());
    rerender(
      <FileUploadPreview
        uploadedFiles={[
          { ...failed, error: undefined, retryable: false, uploading: true },
        ]}
        onRemoveFile={jest.fn()}
        onRetryFile={onRetryFile}
      />,
    );
    expect(
      screen.queryByRole("button", { name: t("fileUpload.retryAria", { name: "report.txt" }) }),
    ).not.toBeInTheDocument();
  });

  it("does not offer retry for denied or restored unavailable files", () => {
    render(
      <FileUploadPreview
        uploadedFiles={[
          {
            file: new File(["x"], "report.txt"),
            uploading: false,
            uploaded: false,
            error: "Denied",
            retryable: false,
          },
        ]}
        onRemoveFile={jest.fn()}
        onRetryFile={jest.fn()}
      />,
    );
    expect(
      screen.queryByRole("button", { name: /Retry upload/ }),
    ).not.toBeInTheDocument();
  });

  it("shows file removal progress and blocks duplicate requests", async () => {
    let finish!: () => void;
    const onRemoveFile = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Test file")]}
        onRemoveFile={onRemoveFile}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: t("fileUpload.removeFileAria") }));
    expect(
      screen.getByRole("button", { name: t("fileUpload.removingFileAria") }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: t("fileUpload.removingFileAria") }));
    expect(onRemoveFile).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    expect(screen.getByRole("button", { name: t("fileUpload.removeFileAria") })).toBeEnabled();
  });

  it("renders a compact Codex-style text-file card", () => {
    const onShowGeneratedTextInField = jest.fn();
    render(
      <FileUploadPreview
        uploadedFiles={[
          createGeneratedTextUpload(
            "First useful characters from the pasted source material.",
          ),
        ]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={jest.fn()}
        onShowGeneratedTextInField={onShowGeneratedTextInField}
      />,
    );

    expect(screen.getByText("Pasted text.txt")).toBeInTheDocument();
    fireEvent.click(screen.getByText(t("fileUpload.showInTextField")));
    expect(onShowGeneratedTextInField).toHaveBeenCalledWith(
      0,
      "First useful characters from the pasted source material.",
    );
    expect(
      screen.queryByText(
        "First useful characters from the pasted source material.",
      ),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" }))).toBeInTheDocument();
  });

  it("opens an editor and auto-saves edited content", () => {
    jest.useFakeTimers();
    const onUpdateGeneratedTextFile = jest.fn();

    render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Original pasted content")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
      />,
    );

    fireEvent.click(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" })));
    const editor = screen.getByLabelText(t("fileUpload.pastedTextAria"));
    expect(editor).toHaveValue("Original pasted content");
    expect(
      screen.getByText(t("fileUpload.changesSaveAuto")),
    ).toBeInTheDocument();

    fireEvent.change(editor, { target: { value: "Edited pasted content" } });
    expect(screen.getByText(t("fileUpload.savingChanges"))).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(600);
    });

    expect(onUpdateGeneratedTextFile).toHaveBeenCalledWith(
      0,
      "Edited pasted content",
    );
  });

  it("shows target incompatibility and keeps inline restoration available", () => {
    const onShowGeneratedTextInField = jest.fn();

    const { rerender } = render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Pasted source material")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={jest.fn()}
        onShowGeneratedTextInField={onShowGeneratedTextInField}
      />,
    );

    expect(screen.queryByText(t("fileUpload.unavailableInAsk"))).not.toBeInTheDocument();

    rerender(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Pasted source material")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={jest.fn()}
        onShowGeneratedTextInField={onShowGeneratedTextInField}
        generatedTextAttachmentsAvailable={false}
      />,
    );

    expect(screen.getByText(t("fileUpload.unavailableInAsk"))).toBeInTheDocument();
    fireEvent.click(screen.getByText(t("fileUpload.showInTextField")));
    expect(onShowGeneratedTextInField).toHaveBeenCalledWith(
      0,
      "Pasted source material",
    );
  });

  it("restores the latest editor content without waiting for autosave", () => {
    jest.useFakeTimers();
    const onShowGeneratedTextInField = jest.fn();
    const onUpdateGeneratedTextFile = jest.fn();

    render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Original pasted content")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
        onShowGeneratedTextInField={onShowGeneratedTextInField}
      />,
    );

    fireEvent.click(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" })));
    fireEvent.change(screen.getByLabelText(t("fileUpload.pastedTextAria")), {
      target: { value: "Latest editor content" },
    });
    fireEvent.click(
      screen.getAllByRole("button", { name: t("fileUpload.showInTextField") }).at(-1)!,
    );

    expect(onShowGeneratedTextInField).toHaveBeenCalledWith(
      0,
      "Latest editor content",
    );
    expect(onUpdateGeneratedTextFile).not.toHaveBeenCalled();
    expect(
      screen.queryByLabelText(t("fileUpload.pastedTextAria")),
    ).not.toBeInTheDocument();
  });

  it("keeps oversized pasted text editable without offering inline restoration", () => {
    render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("A".repeat(25_001))]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={jest.fn()}
        onShowGeneratedTextInField={jest.fn()}
      />,
    );

    expect(screen.queryByText(t("fileUpload.showInTextField"))).not.toBeInTheDocument();
    expect(screen.getByText(t("fileUpload.clickToEdit"))).toBeInTheDocument();
    expect(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" }))).not.toBeDisabled();
  });

  it("flushes pending edits when the editor closes", () => {
    jest.useFakeTimers();
    const onUpdateGeneratedTextFile = jest.fn();

    render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Original pasted content")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
      />,
    );

    fireEvent.click(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" })));
    fireEvent.change(screen.getByLabelText(t("fileUpload.pastedTextAria")), {
      target: { value: "Closed before debounce" },
    });

    fireEvent.click(screen.getByLabelText(t("fileUpload.closeEditorAria")));

    expect(onUpdateGeneratedTextFile).toHaveBeenCalledWith(
      0,
      "Closed before debounce",
    );
  });

  it("flushes pending edits on unmount", () => {
    jest.useFakeTimers();
    const onUpdateGeneratedTextFile = jest.fn();

    const { unmount } = render(
      <FileUploadPreview
        uploadedFiles={[createGeneratedTextUpload("Original pasted content")]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
      />,
    );

    fireEvent.click(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text.txt" })));
    fireEvent.change(screen.getByLabelText(t("fileUpload.pastedTextAria")), {
      target: { value: "Unmounted before debounce" },
    });

    unmount();

    expect(onUpdateGeneratedTextFile).toHaveBeenCalledWith(
      0,
      "Unmounted before debounce",
    );
    expect(onUpdateGeneratedTextFile).toHaveBeenCalledTimes(1);

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(onUpdateGeneratedTextFile).toHaveBeenCalledTimes(1);
  });

  it("saves to the edited attachment after an earlier file is removed", () => {
    jest.useFakeTimers();
    const onUpdateGeneratedTextFile = jest.fn();
    const firstFile = createGeneratedTextUpload(
      "First pasted content",
      "paste_1",
      "Pasted text.txt",
    );
    const secondFile = createGeneratedTextUpload(
      "Second pasted content",
      "paste_2",
      "Pasted text 2.txt",
    );

    const { rerender } = render(
      <FileUploadPreview
        uploadedFiles={[firstFile, secondFile]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
      />,
    );

    fireEvent.click(screen.getByLabelText(t("fileUpload.openFileAria", { name: "Pasted text 2.txt" })));
    fireEvent.change(screen.getByLabelText(t("fileUpload.pastedTextAria")), {
      target: { value: "Updated second pasted content" },
    });

    rerender(
      <FileUploadPreview
        uploadedFiles={[secondFile]}
        onRemoveFile={jest.fn()}
        onUpdateGeneratedTextFile={onUpdateGeneratedTextFile}
      />,
    );

    act(() => {
      jest.advanceTimersByTime(600);
    });

    expect(onUpdateGeneratedTextFile).toHaveBeenCalledWith(
      0,
      "Updated second pasted content",
    );
  });
});
