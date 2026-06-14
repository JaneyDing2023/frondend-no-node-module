import { authClient } from "@/app/[locale]/auth/client";
import { ITerminal } from "@/types/terminal";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { Mock } from "vitest";
import DeviceManager from "./DeviceManager";

vi.mock("@/hooks/useTerminalHub", () => ({
  useTerminal: () => [
    { terminalDescription: "Test Terminal" } as ITerminal,
    () => "Test Terminal",
  ],
  useTerminalManager: () => [[1, 1], [[], []], vi.fn(), vi.fn(), vi.fn()],
}));

vi.mock("@/components/Terminal/Add/TerminalAddModal", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/Terminal/Delete/DeleteTerminalModal", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/Terminal/Edit/TerminalEditModal", () => ({
  default: () => {
    return <></>;
  },
}));

describe("DeviceManager", () => {
  (authClient.useSession as Mock).mockReturnValue({
    data: {
      session: {
        id: "session-id",
        userId: "user-id",
        expiresAt: new Date(Date.now() + 86400000),
      },
      user: {
        id: "user-id",
        email: "test@example.com",
        name: "Test User",
      },
    },
    isPending: false,
  });
  it("renders the title", async () => {
    const result = render(<DeviceManager impersonatedUser={""} />);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Device Manager")).toBeInTheDocument();
  });

  it("renders the selected terminal", async () => {
    const result = render(<DeviceManager impersonatedUser={""} />);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Test Terminal")).toBeInTheDocument();
  });
});
