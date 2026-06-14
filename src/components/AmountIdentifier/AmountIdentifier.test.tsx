import { AmountIdentifier } from "@/components/AmountIdentifier/AmountIdentifier";
import { IAmountIdentifier } from "@/types/billTypes/IAmountIdentifier";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen, within } from "shadow-dom-testing-library";

const amountInputIdentifier: IAmountIdentifier = {
  label: "Payment Amount",
  dropdownList: "",
  isRequired: false,
  isDropdown: false,
};

const dropDownInputIdentifier: IAmountIdentifier = {
  label: "Payment Amount",
  dropdownList: "5|10|15",
  isRequired: false,
  isDropdown: true,
};

vi.mock("next-intl", () => ({
  useFormatter() {
    return {
      number: (value: number, options?: Intl.NumberFormatOptions) =>
        new Intl.NumberFormat("en-US", options).format(value),
    };
  },
}));

describe("AmountIdentifier", () => {
  it("renders amount input", async () => {
    const result = render(
      <AmountIdentifier
        identifier={amountInputIdentifier}
        vegaFormId=""
        customValue=""
        value="1.00"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const amountInput = screen.getByShadowLabelText(
      amountInputIdentifier.label
    );
    expect(amountInput).toBeDefined();
    expect(amountInput).toHaveValue("1.00");
  });

  it("renders amount dropdown", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue=""
        value="5"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const vegaInputSelect = result.container.querySelector(
      `vega-input-select[id="${dropDownInputIdentifier.label}"]`
    );

    expect(vegaInputSelect).toBeDefined();
  });

  it("renders amount dropdown expected elements", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue=""
        value="5"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const menuItems = screen.getByShadowRole("menu");
    const options = dropDownInputIdentifier.dropdownList.split("|");

    options.forEach((o) => {
      const item = within(menuItems).getAllByShadowLabelText(o);
      expect(item).toBeDefined();
    });
  });

  it("renders custom amount input", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue="5.00"
        value="Custom Amount"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const customAmountInput = screen.getByShadowLabelText("Custom Amount");

    expect(customAmountInput).toBeDefined();
    expect(customAmountInput).toHaveValue("5.00");
  });

  it("formats integer value as currency for amount input", async () => {
    const result = render(
      <AmountIdentifier
        identifier={amountInputIdentifier}
        vegaFormId=""
        customValue=""
        value="5"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const amountInput = screen.getByShadowLabelText(
      amountInputIdentifier.label
    );
    expect(amountInput).toHaveValue("5.00");
  });

  it("formats integer customValue as currency", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue="5"
        value="Custom Amount"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const customAmountInput = screen.getByShadowLabelText("Custom Amount");
    expect(customAmountInput).toHaveValue("5.00");
  });

  it("renders dropdown with correct number of options", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue=""
        value="5"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const menuItems = screen.getByShadowRole("menu");
    const options = dropDownInputIdentifier.dropdownList.split("|");
    const items = within(menuItems).getAllByShadowRole("menuitem");
    expect(items).toHaveLength(options.length);
  });

  it("does not format dropdown option values with decimals", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue=""
        value="5"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const menuItems = screen.getByShadowRole("menu");
    const rawOptions = dropDownInputIdentifier.dropdownList.split("|");

    rawOptions.forEach((o) => {
      const item = within(menuItems).getAllByShadowLabelText(o);
      expect(item).toBeDefined();
      expect(item.length).toBeGreaterThan(0);
    });
  });

  it("does not show custom amount input when numeric dropdown value is selected", async () => {
    const result = render(
      <AmountIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        customValue=""
        value="10"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const customAmountInput = result.container.querySelector(
      'vega-input[id="customAmount"]'
    );
    expect(customAmountInput).toBeNull();
  });

  it("shows custom amount input when non-numeric dropdown value is selected", async () => {
    const dropDownWithCustom: IAmountIdentifier = {
      label: "Payment Amount",
      dropdownList: "5|10|Custom Amount",
      isRequired: false,
      isDropdown: true,
    };

    const result = render(
      <AmountIdentifier
        identifier={dropDownWithCustom}
        vegaFormId=""
        customValue=""
        value="Custom Amount"
        onVegaChange={vi.fn()}
        onCustomAmountVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const customAmountInput = result.container.querySelector(
      'vega-input[id="customAmount"]'
    );
    expect(customAmountInput).toBeDefined();
    expect(customAmountInput).not.toBeNull();
  });
});
