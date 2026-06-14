import { render } from "@testing-library/react";
import CardPresentSelector from "@/components/Payment/CardPresentSelector";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { screen } from "shadow-dom-testing-library";

describe("CardPresentSelector", () => {
  it("renders component", async () => {
    const result = render(
      <CardPresentSelector
        paymentDataUpdater={vi.fn()}
        onSecurityCodeRequiredChange={vi.fn()}
      />
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowText("Card Present")).toBeDefined();
    expect(screen.getByShadowText("Card Not Present")).toBeDefined();
  });
});
