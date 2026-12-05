import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const rt = (key: Parameters<typeof translate>[1]) =>
  translate(DEFAULT_LOCALE, key);

type MockConnection = {
  connectionId: string;
  name: string;
  osInfo?: {
    platform: string;
    arch: string;
    release: string;
    hostname: string;
  };
  lastSeen: number;
  isDesktop: boolean;
};

let mockConnections: MockConnection[] | undefined;
let mockLocalConnectAvailable = true;
const mockGetToken = jest.fn<() => Promise<{ token: string }>>();
const mockRegenerateToken = jest.fn<() => Promise<{ token: string }>>();
const mockWriteText = jest.fn<(text: string) => Promise<void>>();

jest.mock("@/convex/_generated/api", () => ({
  api: {
    localSandbox: {
      getToken: "getToken",
      regenerateToken: "regenerateToken",
    },
  },
}));

jest.mock("convex/react", () => ({
  useMutation: jest.fn((mutation: string) =>
    mutation === "getToken" ? mockGetToken : mockRegenerateToken,
  ),
}));

jest.mock("@/app/contexts/GlobalState", () => ({
  useGlobalState: () => ({
    localConnections: mockConnections,
  }),
}));

jest.mock("@/lib/desktop-availability", () => ({
  get LOCAL_CONNECT_AVAILABLE() {
    return mockLocalConnectAvailable;
  },
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  },
}));

const { RemoteControlTab } = jest.requireActual<
  typeof import("../RemoteControlTab")
>("../RemoteControlTab");
const { toast } = jest.requireMock<typeof import("sonner")>("sonner");

const remoteConnection: MockConnection = {
  connectionId: "conn-remote-1",
  name: "My Machine",
  osInfo: {
    platform: "darwin",
    arch: "arm64",
    release: "25.0.0",
    hostname: "devbox",
  },
  lastSeen: 123,
  isDesktop: false,
};

const secondRemoteConnection: MockConnection = {
  ...remoteConnection,
  connectionId: "conn-remote-2",
  name: "Second Machine",
  osInfo: {
    ...remoteConnection.osInfo!,
    hostname: "second-devbox",
  },
};

const desktopConnection: MockConnection = {
  connectionId: "conn-desktop-1",
  name: "Solider Desktop",
  osInfo: {
    platform: "darwin",
    arch: "arm64",
    release: "25.0.0",
    hostname: "bobbys-mac",
  },
  lastSeen: 123,
  isDesktop: true,
};

describe("RemoteControlTab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockConnections = [];
    mockLocalConnectAvailable = true;
    mockGetToken.mockResolvedValue({ token: "test-token" });
    mockRegenerateToken.mockResolvedValue({ token: "regenerated-token" });
    mockWriteText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: mockWriteText },
    });
  });

  it("hides setup when a new local connection appears", async () => {
    mockConnections = [remoteConnection];
    const { rerender } = render(<RemoteControlTab />);

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.connectAnother") }),
    );
    expect(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    ).toBeInTheDocument();

    mockConnections = [remoteConnection, secondRemoteConnection];
    rerender(<RemoteControlTab />);

    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: rt("remoteControl.connectAnother"),
        }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole("button", { name: rt("remoteControl.copyAria") }),
    ).not.toBeInTheDocument();
  });

  it("treats existing connections as the initial UI baseline", async () => {
    mockConnections = undefined;
    const { rerender } = render(<RemoteControlTab />);

    mockConnections = [remoteConnection];
    rerender(<RemoteControlTab />);

    await waitFor(() => {
      expect(screen.getByText("devbox")).toBeInTheDocument();
    });
    expect(
      screen.queryByText(rt("remoteControl.quickStart")),
    ).not.toBeInTheDocument();
  });

  it("shows a desktop bridge as an active connection", () => {
    mockConnections = [desktopConnection];

    render(<RemoteControlTab />);

    expect(screen.getByText("bobbys-mac")).toBeInTheDocument();
    expect(
      screen.getByText(rt("remoteControl.desktopConnected")),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(rt("remoteControl.noConnections")),
    ).not.toBeInTheDocument();
  });

  it("replaces setup with a connect-another action when already connected", () => {
    mockConnections = [remoteConnection];
    render(<RemoteControlTab />);

    expect(
      screen.queryByText(rt("remoteControl.quickStart")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: rt("remoteControl.copyAria") }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.connectAnother") }),
    );

    expect(
      screen.getByText(rt("remoteControl.connectAnotherHeading")),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    ).toBeInTheDocument();
  });

  it("generates a token and copies a ready-to-run command in one action", async () => {
    render(<RemoteControlTab />);

    expect(screen.getByText(/--token <token>/)).toBeInTheDocument();
    expect(
      screen.getByText(rt("remoteControl.copyCommand")),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    );

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalledWith(
        expect.stringContaining("--token test-token"),
      );
    });
    expect(mockGetToken).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith(rt("remoteControl.copiedToast"));
    expect(
      screen.getByRole("button", { name: rt("remoteControl.copiedAria") }),
    ).toHaveTextContent(rt("remoteControl.copied"));
    expect(screen.queryByText(/test-token/)).not.toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("reuses the generated token when the command is copied again", async () => {
    render(<RemoteControlTab />);

    const copyButton = screen.getByRole("button", {
      name: rt("remoteControl.copyAria"),
    });
    fireEvent.click(copyButton);
    await waitFor(() => expect(mockWriteText).toHaveBeenCalledTimes(1));

    fireEvent.click(copyButton);
    await waitFor(() => expect(mockWriteText).toHaveBeenCalledTimes(2));

    expect(mockGetToken).toHaveBeenCalledTimes(1);
    expect(mockWriteText).toHaveBeenLastCalledWith(
      expect.stringContaining("--token test-token"),
    );
  });

  it("disables the action while the connect command is being prepared", async () => {
    let resolveToken: ((value: { token: string }) => void) | undefined;
    mockGetToken.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveToken = resolve;
        }),
    );
    render(<RemoteControlTab />);

    const copyButton = screen.getByRole("button", {
      name: rt("remoteControl.copyAria"),
    });
    fireEvent.click(copyButton);

    expect(copyButton).toBeDisabled();
    expect(
      screen.getByText(rt("remoteControl.preparingDesc")),
    ).toBeInTheDocument();

    resolveToken?.({ token: "test-token" });
    await waitFor(() => expect(copyButton).toBeEnabled());
  });

  it("allows the generated token to be reset", async () => {
    render(<RemoteControlTab />);

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    );
    const resetButton = await screen.findByRole("button", {
      name: rt("remoteControl.resetToken"),
    });
    fireEvent.click(resetButton);

    await waitFor(() => expect(mockRegenerateToken).toHaveBeenCalledTimes(1));
    expect(toast.success).toHaveBeenLastCalledWith(
      rt("remoteControl.tokenResetToast"),
    );
  });

  it("keeps command copying and token reset mutually exclusive", async () => {
    render(<RemoteControlTab />);

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    );
    const resetButton = await screen.findByRole("button", {
      name: rt("remoteControl.resetToken"),
    });

    let resolveClipboard: (() => void) | undefined;
    mockWriteText.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveClipboard = resolve;
        }),
    );
    const copyButton = screen.getByRole("button", {
      name: rt("remoteControl.copiedAria"),
    });
    fireEvent.click(copyButton);

    expect(resetButton).toBeDisabled();
    await waitFor(() => expect(mockWriteText).toHaveBeenCalledTimes(2));
    resolveClipboard?.();
    await waitFor(() => expect(resetButton).toBeEnabled());

    let resolveReset: ((value: { token: string }) => void) | undefined;
    mockRegenerateToken.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveReset = resolve;
        }),
    );
    fireEvent.click(resetButton);

    expect(copyButton).toBeDisabled();
    expect(resetButton).toHaveTextContent(rt("remoteControl.resetting"));
    await waitFor(() => expect(mockRegenerateToken).toHaveBeenCalledTimes(1));
    resolveReset?.({ token: "regenerated-token" });
    await waitFor(() => expect(copyButton).toBeEnabled());
  });

  it("handles a rejected clipboard write without a false success", async () => {
    mockWriteText.mockRejectedValue(
      new DOMException("Document is not focused"),
    );
    render(<RemoteControlTab />);

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        rt("remoteControl.copyFailedToast"),
      );
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("does not copy a placeholder command when token generation fails", async () => {
    mockGetToken.mockRejectedValue(new Error("Token service unavailable"));
    render(<RemoteControlTab />);

    fireEvent.click(
      screen.getByRole("button", { name: rt("remoteControl.copyAria") }),
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        rt("remoteControl.copyFailedToast"),
      );
    });
    expect(mockWriteText).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("hides CLI setup and connect-another controls when local connect releases are unavailable", () => {
    mockLocalConnectAvailable = false;
    mockConnections = [remoteConnection];

    const { rerender } = render(<RemoteControlTab />);

    expect(screen.getByText("devbox")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: rt("remoteControl.connectAnother"),
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: rt("remoteControl.copyAria") }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/--token <token>/)).not.toBeInTheDocument();

    mockConnections = [];
    rerender(<RemoteControlTab />);

    expect(
      screen.getByText(rt("remoteControl.noConnections")),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(rt("remoteControl.connectBelow")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(rt("remoteControl.quickStart")),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: rt("remoteControl.copyAria") }),
    ).not.toBeInTheDocument();
  });
});
