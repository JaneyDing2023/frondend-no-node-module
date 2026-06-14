import { BillTypeIdentifier } from "@/components/BillTypeIdentifier/BillTypeIdentifier";
import { IIdentifier } from "@/types/billTypes/IIdentifier";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const inputIdentifier: IIdentifier = {
  label: "Invoice Number",
  selectionList: "",
  isRequired: false,
  isDropdown: false,
  regex: "",
  searchable: false,
  mustMatchSearchTerm: false,
  requiredForSearch: false,
  allowForBillRegistration: false,
  isSearchOnly: false,
};

const dropDownInputIdentifier: IIdentifier = {
  label: "Utility Type",
  selectionList: "WATER|ELECTRIC|GAS",
  isRequired: false,
  isDropdown: true,
  regex: "",
  searchable: false,
  mustMatchSearchTerm: false,
  requiredForSearch: false,
  allowForBillRegistration: false,
  isSearchOnly: false,
};

describe("BillTypeIdentifier", () => {
  it("renders input", async () => {
    const result = render(
      <BillTypeIdentifier
        identifier={inputIdentifier}
        vegaFormId=""
        value="123"
        onVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const input = screen.getByShadowLabelText(inputIdentifier.label);
    expect(input).toBeDefined();
    expect(input).toHaveValue("123");
  });

  it("renders identifier dropdown", async () => {
    const result = render(
      <BillTypeIdentifier
        identifier={inputIdentifier}
        vegaFormId=""
        value="5"
        onVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const vegaInputSelect = result.container.querySelector(
      `vega-input-select[id="${dropDownInputIdentifier.label}"]`
    );

    expect(vegaInputSelect).toBeDefined();
  });

  it("renders identifier dropdown expected elements", async () => {
    const result = render(
      <BillTypeIdentifier
        identifier={dropDownInputIdentifier}
        vegaFormId=""
        value="WATER"
        onVegaChange={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    const menuItems = screen.getAllByShadowRole("menuitem");
    const options = dropDownInputIdentifier.selectionList.split("|");

    expect(menuItems).toHaveLength(options.length);

    menuItems.forEach((el) => {
      const label = el.querySelector(
        ".vega-dropdown-item-label"
      ) as HTMLElement;
      expect(options).toContain(label.innerHTML);
    });
  });
});
