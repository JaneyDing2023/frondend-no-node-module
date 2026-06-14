import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import PageHeader from "@/components/Common/PageHeader";

const renderComponentToTest = () =>
  render(
    <PageHeader textPrimary="Primary Text" textSecondary="Secondary Text" />
  );

describe("PageHeader", () => {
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

  it("renders primary text default style font-h4", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Primary Text")).toHaveClass("v-font-h4");
  });
});
