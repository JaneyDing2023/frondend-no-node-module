import PopoverItem from "@/components/Sidebar/DeviceManager/PopoverItem";
import { DeviceType } from "@/types/terminal/enums/DeviceType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const component = (isSelected: boolean, isOnline: boolean = false) => (
  <PopoverItem
    editable={true}
    isSelected={isSelected}
    terminal={{
      deviceType: DeviceType.PAX,
      isConnected: isOnline,
      isLocal: false,
      isSelected: true,
      lastConnectedDateUTC: new Date().toISOString(),
      make: "",
      model: "",
      serialNumber: "",
      terminalDescription: "PAX Device",
      terminalUserId: 0,
    }}
    selectTerminal={vi.fn()}
    removeTerminal={vi.fn()}
    updateTerminal={vi.fn()}
  />
);

describe("PopoverItem", () => {
  it("renders with terminal description", async () => {
    const result = render(component(false));

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("PAX Device")).toBeDefined();
  });

  it("renders selected item with border", async () => {
    const result = render(component(true));

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector("vega-chip")?.getAttribute("variant")
    ).toBe("outlined");
  });

  it("renders status danger when terminal is offline", async () => {
    const result = render(component(true));

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector("vega-chip")?.getAttribute("status-color")
    ).toBe("bg-danger");
  });

  it("renders status success when terminal is online", async () => {
    const result = render(component(true, true));

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector("vega-chip")?.getAttribute("status-color")
    ).toBe("bg-status-success");
  });

  it("renders with an edit button", async () => {
    const result = render(component(false));

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Edit")).toBeDefined();
  });

  it("renders with an edit button", async () => {
    const result = render(component(false));

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Delete")).toBeDefined();
  });
});
