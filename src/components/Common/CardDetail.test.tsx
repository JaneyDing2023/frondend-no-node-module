import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import CardDetail from "@/components/Common/CardDetail";

const renderComponentToTest = () =>
  render(
    <CardDetail textPrimary="Primary Text" textSecondary="Secondary Text" />
  );

describe("CardDetail", () => {
  it("renders primary text", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Primary Text")).toBeDefined();
  });

  it("renders secondary text", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Secondary Text")).toBeDefined();
  });
});
