import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { describe, it, expect, vi } from "vitest";
import CardSwipeError from "@/components/Common/CardSwipe/CardSwipeError";

describe("CardSwipeError", () => {
  const mockOnBack = vi.fn();
  const mockOnCancel = vi.fn();
  const mockOnTryAgain = vi.fn();
  const testMessage = "Connection timeout. Please try again.";

  it("renders the error message", async () => {
    const result = render(
      <CardSwipeError
        message={testMessage}
        onBack={mockOnBack}
        onCancel={mockOnCancel}
        onTryAgain={mockOnTryAgain}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Oops! We ran into a snag!")).toBeDefined();
    expect(screen.getByShadowText(testMessage)).toBeDefined();
  });

  it("renders all action buttons", async () => {
    const result = render(
      <CardSwipeError
        message={testMessage}
        onBack={mockOnBack}
        onCancel={mockOnCancel}
        onTryAgain={mockOnTryAgain}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector("vega-button[label='Cancel']")
    ).toBeDefined();
    expect(
      result.container.querySelector("vega-button[label='Back']")
    ).toBeDefined();
    expect(
      result.container.querySelector("vega-button[label='Try Again']")
    ).toBeDefined();
  });

  it("calls onCancel when cancel button is clicked", async () => {
    const result = render(
      <CardSwipeError
        message={testMessage}
        onBack={mockOnBack}
        onCancel={mockOnCancel}
        onTryAgain={mockOnTryAgain}
      />
    );

    await waitForVegaReady(result, 500);

    const cancelButton = result.container.querySelector(
      "vega-button[label='Cancel']"
    ) as HTMLElement;
    cancelButton.dispatchEvent(
      new CustomEvent("vegaClick", { bubbles: true, composed: true })
    );

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("calls onBack when back button is clicked", async () => {
    const result = render(
      <CardSwipeError
        message={testMessage}
        onBack={mockOnBack}
        onCancel={mockOnCancel}
        onTryAgain={mockOnTryAgain}
      />
    );

    await waitForVegaReady(result, 500);

    const backButton = result.container.querySelector(
      "vega-button[label='Back']"
    ) as HTMLElement;
    backButton.dispatchEvent(
      new CustomEvent("vegaClick", { bubbles: true, composed: true })
    );

    expect(mockOnBack).toHaveBeenCalledOnce();
  });

  it("calls onTryAgain when try again button is clicked", async () => {
    const result = render(
      <CardSwipeError
        message={testMessage}
        onBack={mockOnBack}
        onCancel={mockOnCancel}
        onTryAgain={mockOnTryAgain}
      />
    );

    await waitForVegaReady(result, 500);

    const tryAgainButton = result.container.querySelector(
      "vega-button[label='Try Again']"
    ) as HTMLElement;
    tryAgainButton.dispatchEvent(
      new CustomEvent("vegaClick", { bubbles: true, composed: true })
    );

    expect(mockOnTryAgain).toHaveBeenCalledOnce();
  });
});
