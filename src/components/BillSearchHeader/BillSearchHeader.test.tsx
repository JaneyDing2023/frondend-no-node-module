import BillSearchHeader from "@/components/BillSearchHeader/BillSearchHeader";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

describe("BillSearchHeader", () => {
  it("renders component", async () => {
    const result = render(<BillSearchHeader>{null}</BillSearchHeader>);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Manage Bills"));
  });
});
