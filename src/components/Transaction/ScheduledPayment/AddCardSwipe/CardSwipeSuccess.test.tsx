import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { describe, it, expect, vi } from "vitest";
import CardSwipeSuccess from "./CardSwipeSuccess";

describe("CardSwipeSuccess", () => {
  it("renders the success message", async () => {
    const mockOnClose = vi.fn();

    const result = render(<CardSwipeSuccess onClose={mockOnClose} />);

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Successful!")).toBeDefined();
    expect(
      screen.getByShadowText("The payment method has been added.")
    ).toBeDefined();
  });

  it("renders close button", async () => {
    const mockOnClose = vi.fn();

    const result = render(<CardSwipeSuccess onClose={mockOnClose} />);

    await waitForVegaReady(result, 500);

    const closeButton = result.container.querySelector(
      "vega-button[label='Close']"
    );
    expect(closeButton).toBeDefined();
  });

  it("calls onClose when close button is clicked", async () => {
    const mockOnClose = vi.fn();

    const result = render(<CardSwipeSuccess onClose={mockOnClose} />);

    await waitForVegaReady(result, 500);

    const closeButton = result.container.querySelector(
      "vega-button[label='Close']"
    ) as HTMLElement;
    closeButton.dispatchEvent(
      new CustomEvent("vegaClick", { bubbles: true, composed: true })
    );

    expect(mockOnClose).toHaveBeenCalledOnce();
  });
});
