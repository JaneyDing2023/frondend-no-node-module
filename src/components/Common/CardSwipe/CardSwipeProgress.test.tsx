import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { describe, it, expect, vi } from "vitest";
import CardSwipeProgress from "@/components/Common/CardSwipe/CardSwipeProgress";

describe("CardSwipeProgress", () => {
  it("renders the progress message", async () => {
    const mockOnCancel = vi.fn();

    const result = render(<CardSwipeProgress onCancel={mockOnCancel} />);

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("Obtaining Card Information...")
    ).toBeDefined();
    expect(
      screen.getByShadowText("Follow the instructions on your terminal device.")
    ).toBeDefined();
  });

  it("renders cancel button", async () => {
    const mockOnCancel = vi.fn();

    const result = render(<CardSwipeProgress onCancel={mockOnCancel} />);

    await waitForVegaReady(result, 500);

    const cancelButton = result.container.querySelector(
      "vega-button[label='Cancel']"
    );
    expect(cancelButton).toBeDefined();
  });

  it("calls onCancel when cancel button is clicked", async () => {
    const mockOnCancel = vi.fn();

    const result = render(<CardSwipeProgress onCancel={mockOnCancel} />);

    await waitForVegaReady(result, 500);

    const cancelButton = result.container.querySelector(
      "vega-button[label='Cancel']"
    ) as HTMLElement;
    cancelButton.dispatchEvent(
      new CustomEvent("vegaClick", { bubbles: true, composed: true })
    );

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });
});
