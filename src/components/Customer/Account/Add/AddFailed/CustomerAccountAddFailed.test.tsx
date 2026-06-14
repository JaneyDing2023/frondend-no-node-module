import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CustomerAccountAddFailed from "@/components/Customer/Account/Add/AddFailed/CustomerAccountAddFailed";

describe("CustomerAccountAddFailed", () => {
  it("renders component", async () => {
    const message = "Error occurred when trying to add customer's account!";

    const result = render(
      <CustomerAccountAddFailed
        message={message}
        onBack={() => {}}
        onCancel={() => {}}
        onTryAgain={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(message)).toBeDefined();
    expect(screen.getByShadowText("Oops! We ran into a snag!")).toBeDefined();
    expect(screen.getByShadowText("Try Again")).toBeDefined();
    expect(screen.getByShadowText("Back")).toBeDefined();
    expect(screen.getByShadowText("Cancel")).toBeDefined();
  });
});
