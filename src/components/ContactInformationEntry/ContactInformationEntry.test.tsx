import ContactInformationEntry from "@/components/ContactInformationEntry/ContactInformationEntry";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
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
  onlyAllowChecking: true,
  phoneNumberIsRequired: true,
  stateIsRequired: true,
  tokenizationIsAllowed: true,
  visaIsAccepted: true,
  zipIsRequired: true,
  mobilePhoneNumberIsRequired: true,
};

const renderComponentToTest = () =>
  render(
    <ContactInformationEntry
      header="Test"
      subHeader="like a boss"
      contactDefault={{} as CreateCustomerAccount}
      merchantConfigurations={merchantConfigurations}
      onSubmit={vi.fn()}
      actionButtonsFragment={<></>}
    />
  );

describe("Contact Information Entry", () => {
  it("renders the email address input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Email Address")).toBeDefined();
  });

  it("renders the phone input component", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Alternate Phone Number")).toBeDefined();
  });
});
