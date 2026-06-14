import { ConnectionState } from "@/types/terminal/enums/ConnectionState";
import { DeviceType } from "@/types/terminal/enums/DeviceType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import TerminalList from "./TerminalList";

vi.mock("@/app/api/ApiKeyActions", () => ({
  getApiKey: vi.fn(),
}));

vi.mock("@/app/api/ApplicationKeyActions", () => ({
  getApplicationKey: vi.fn(),
}));

vi.mock("@/app/api/CustomerAccountActions", () => ({
  insertCustomerAccountFromCreditToken: vi.fn(),
}));

describe("Terminal List", () => {
  it("renders the title", async () => {
    const result = render(
      <TerminalList
        connectionState={ConnectionState.Connected}
        terminals={[]}
        title="Bolletta Device Service"
        removeTerminal={vi.fn()}
        updateTerminal={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText("Bolletta Device Service")).toBeInTheDocument();
  });

  it("renders no connection established when not connected", async () => {
    const result = render(
      <TerminalList
        connectionState={ConnectionState.Connecting}
        terminals={[]}
        title="Bolletta Device Service"
        removeTerminal={vi.fn()}
        updateTerminal={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText("No connection established")).toBeInTheDocument();
  });

  it("renders no devices available when connected but no terminals found", async () => {
    const result = render(
      <TerminalList
        connectionState={ConnectionState.Connected}
        terminals={[]}
        title="Bolletta Device Service"
        removeTerminal={vi.fn()}
        updateTerminal={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText("No device(s) available")).toBeInTheDocument();
  });

  it("renders device when connected", async () => {
    const result = render(
      <TerminalList
        connectionState={ConnectionState.Connected}
        terminals={[
          {
            deviceType: DeviceType.PAX,
            isConnected: true,
            isLocal: false,
            isSelected: true,
            lastConnectedDateUTC: new Date().toISOString(),
            make: "",
            model: "",
            serialNumber: "",
            terminalDescription: "PAX Device",
            terminalUserId: 0,
          },
        ]}
        title="Bolletta Device Service"
        removeTerminal={vi.fn()}
        updateTerminal={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("PAX Device")).toBeInTheDocument();
  });
});
