import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CustomerAccountAddSuccess from "@/components/Customer/Account/Add/AddSuccess/CustomerAccountAddSuccess";

describe("CustomerAccountAddSuccess", () => {
  it("renders component", async () => {
    const result = render(
      <CustomerAccountAddSuccess onDone={() => {}} onClose={() => {}} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Success!")).toBeDefined();
    expect(
      screen.getByShadowText("Your customer's payment method has been added.")
    ).toBeDefined();
    expect(screen.getByShadowText("Exit to Customers")).toBeDefined();
    expect(screen.getByShadowText("Close")).toBeDefined();
  });
});
