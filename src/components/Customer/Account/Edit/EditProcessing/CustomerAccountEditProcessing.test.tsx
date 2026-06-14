import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CustomerAccountEditProcessing from "@/components/Customer/Account/Edit/EditProcessing/CustomerAccountEditProcessing";

describe("CustomerAccountEditProcessing", () => {
  it("renders component", async () => {
    const result = render(<CustomerAccountEditProcessing />);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Editing Payment Method...")).toBeDefined();
    expect(
      screen.getByShadowText(
        "Please stay on this screen while your changes are being saved."
      )
    ).toBeDefined();
  });
});
