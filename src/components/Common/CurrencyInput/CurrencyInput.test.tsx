import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import CurrencyInput from "./CurrencyInput";

describe("CurrencyInput", () => {
  it("renders with the dollar sign prefix icon", async () => {
    const result = render(
      <CurrencyInput id="amount" label="Amount" onVegaChange={vi.fn()} />
    );

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(vegaInput).toHaveAttribute("prefix-icon", "far fa-dollar-sign");
  });

  it("renders with numeric inputmode", async () => {
    const result = render(
      <CurrencyInput id="amount" label="Amount" onVegaChange={vi.fn()} />
    );

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(vegaInput).toHaveAttribute("inputmode", "numeric");
  });

  it("formats initial value to two decimal places", async () => {
    const result = render(
      <CurrencyInput
        id="amount"
        label="Amount"
        value="10"
        onVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(vegaInput).toHaveAttribute("value", "10.00");
  });

  it("formats initial decimal value to two decimal places", async () => {
    const result = render(
      <CurrencyInput
        id="amount"
        label="Amount"
        value="25.5"
        onVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(vegaInput).toHaveAttribute("value", "25.50");
  });

  it("renders without a value when no initial value is provided", async () => {
    const result = render(
      <CurrencyInput id="amount" label="Amount" onVegaChange={vi.fn()} />
    );

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(vegaInput).not.toHaveAttribute("value");
  });

  it("does not throw when onVegaChange is not provided", async () => {
    const result = render(<CurrencyInput id="amount" label="Amount" />);

    await waitForVegaReady(result, 500);

    const vegaInput = result.container.querySelector('vega-input[id="amount"]');
    expect(() => {
      vegaInput?.dispatchEvent(
        new CustomEvent("vegaChange", { detail: "50.00" })
      );
    }).not.toThrow();
  });
});
