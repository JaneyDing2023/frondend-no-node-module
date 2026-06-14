import BillingAddressEntry from "@/components/BillingAddressEntry/BillingAddressEntry";
import { IBillingInformation } from "@/types/IBillingInformation";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const merchantConfigurations: IMerchantAccountConfiguration = {
  addressIsRequired: true,
  allowAch: true,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  cityIsRequired: true,
  defaultPaymentOption: "Credit",
  discoverIsAccepted: true,
  emailIsRequired: true,
  firstNameIsRequired: true,
  lastNameIsRequired: true,
  masterCardIsAccepted: true,
  middleNameIsRequired: true,
  mobilePhoneNumberIsRequired: true,
  onlyAllowChecking: true,
  phoneNumberIsRequired: true,
  stateIsRequired: true,
  tokenizationIsAllowed: true,
  visaIsAccepted: true,
  zipIsRequired: true,
};

const renderComponentToTest = () =>
  render(
    <BillingAddressEntry
      header="Jest"
      subHeader="Test"
      billingInformationDefault={{} as IBillingInformation}
      merchantConfigurations={merchantConfigurations}
      onSubmit={vi.fn()}
      actionButtonsFragment={<div>Action Buttons</div>}
    />
  );

describe("Billing Address Entry", () => {
  it("renders first name input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("First Name")).toBeDefined();
  });

  it("renders last name input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Last Name")).toBeDefined();
  });

  it("renders middle name input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Middle Name")).toBeDefined();
  });

  it("renders address input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Address")).toBeDefined();
  });

  it("renders city input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("City")).toBeDefined();
  });

  it("renders state input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("State")).toBeDefined();
  });

  it("renders postal code component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Postal Code")).toBeDefined();
  });

  it("renders country input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Country")).toBeDefined();
  });

  it("renders country drop-down with default value of US", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector(`vega-input-select[label="Country"]`)
    ).toHaveValue("US");
  });
});
