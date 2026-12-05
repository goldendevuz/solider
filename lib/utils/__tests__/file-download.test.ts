import { downloadFile } from "../file-download";
import { saveFileToLocal, revealFileInDir } from "@/app/hooks/useTauri";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { toast } from "sonner";

jest.mock("@/app/hooks/useTauri", () => ({
  isTauriEnvironment: () => true,
  saveFileToLocal: jest.fn(),
  revealFileInDir: jest.fn(),
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const save = jest.mocked(saveFileToLocal);
const report = {
  filename: "finding.md",
  content: "```python\nprint(1 + 1)\n```\n[Evidence](https://example.test)",
};

beforeEach(() => {
  jest.clearAllMocks();
  document.documentElement.lang = "";
});

it("silently cancels a native save without reporting success or failure", async () => {
  save.mockResolvedValue(null);
  await expect(downloadFile(report)).resolves.toEqual({ outcome: "canceled" });
  expect(toast.success).not.toHaveBeenCalled();
  expect(toast.error).not.toHaveBeenCalled();
});

it("reports a native write failure without rejecting the UI click", async () => {
  save.mockRejectedValue(new Error("Permission denied"));
  await expect(downloadFile(report)).resolves.toEqual({ outcome: "failed" });
  expect(toast.error).toHaveBeenCalledWith(
    translate(DEFAULT_LOCALE, "chatToasts.saveFileFailed"),
  );
  expect(toast.success).not.toHaveBeenCalled();
});

it("preserves content and reveals the user-selected destination after saving", async () => {
  document.documentElement.lang = "ru";
  save.mockResolvedValue("/chosen/report.md");
  await expect(downloadFile(report)).resolves.toEqual({ outcome: "success" });
  expect(save).toHaveBeenCalledWith(report.filename, report.content);
  expect(toast.success).toHaveBeenCalledWith(
    translate("ru", "chatToasts.fileSaved"),
    expect.objectContaining({
      action: expect.objectContaining({
        label: translate("ru", "chatToasts.showInFinder"),
      }),
    }),
  );
  const options = jest.mocked(toast.success).mock.calls[0][1];
  options?.action &&
    typeof options.action === "object" &&
    options.action.onClick(new MouseEvent("click") as never);
  expect(revealFileInDir).toHaveBeenCalledWith("/chosen/report.md");
});

it("identifies an older Desktop shell without a save command", async () => {
  save.mockRejectedValue("Command save_file_with_dialog not found");
  await expect(downloadFile(report)).resolves.toEqual({
    outcome: "failed",
    reason: "unsupported_native",
  });
  expect(toast.error).toHaveBeenCalledWith(
    translate(DEFAULT_LOCALE, "chatToasts.updateDesktopSaveReports"),
  );
});
