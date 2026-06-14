import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CustomerAccountAddProcessing from "@/components/Customer/Account/Add/AddProcessing/CustomerAccountAddProcessing";

describe("CustomerAccountAddProcessing", () => {
  it("renders component", async () => {
    const result = render(<CustomerAccountAddProcessing />);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Adding Payment Method...")).toBeDefined();
    expect(
      screen.getByShadowText(
        "Please stay on this screen while your changes are being saved."
      )
    ).toBeDefined();
  });
});
