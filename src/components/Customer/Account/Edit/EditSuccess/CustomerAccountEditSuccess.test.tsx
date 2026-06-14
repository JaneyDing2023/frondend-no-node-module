import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CustomerAccountEditSuccess from "@/components/Customer/Account/Edit/EditSuccess/CustomerAccountEditSuccess";

describe("CustomerAccountEditSuccess", () => {
  it("renders component", async () => {
    const result = render(
      <CustomerAccountEditSuccess onDone={() => {}} onClose={() => {}} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Success!")).toBeDefined();
    expect(
      screen.getByShadowText("Your customer's payment method has been edited.")
    ).toBeDefined();
    expect(screen.getByShadowText("Exit to Customers")).toBeDefined();
    expect(screen.getByShadowText("Close")).toBeDefined();
  });
});
