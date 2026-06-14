import RoutingNumberInput from "@/components/RoutingNumberInput/RoutingNumberInput";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

describe("RoutingNumberInput", () => {
  it("renders inputs", async () => {
    const result = render(
      <RoutingNumberInput accountType={"Personal Checking"} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Routing Number")).toBeDefined();
  });
});
