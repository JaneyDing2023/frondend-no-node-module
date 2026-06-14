import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import AccountHolderForm from "@/components/AccountHolderForm/AccountHolderForm";

describe("AccountHolderForm", () => {
  it("renders input fields", async () => {
    const result = render(
      <AccountHolderForm
        merchantConfigurations={{
          firstNameIsRequired: true,
          middleNameIsRequired: true,
          lastNameIsRequired: true,
          addressIsRequired: true,
          cityIsRequired: true,
          stateIsRequired: true,
          zipIsRequired: true,
          phoneNumberIsRequired: true,
          emailIsRequired: true,
          mobilePhoneNumberIsRequired: true,
        }}
        header="header"
        subHeader="subheader"
        updateAccountHolder={vi.fn()}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByShadowLabelText("First Name")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("Middle Name")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("Last Name")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("Address")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("City")).toBeInTheDocument();
    expect(screen.getByShadowText("State")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("Postal Code")).toBeInTheDocument();
    expect(screen.getByShadowText("Country")).toBeInTheDocument();
  });

  it("renders input fields with default values", async () => {
    const result = render(
      <AccountHolderForm
        billingInformationDefault={{
          business: "",
          firstName: "first",
          middleName: "middle",
          lastName: "last",
          address: "address",
          city: "city",
          state: "Alabama",
          postal: "12345",
          country: "US",
        }}
        merchantConfigurations={{
          firstNameIsRequired: true,
          middleNameIsRequired: true,
          lastNameIsRequired: true,
          addressIsRequired: true,
          cityIsRequired: true,
          stateIsRequired: true,
          zipIsRequired: true,
          phoneNumberIsRequired: true,
          emailIsRequired: true,
          mobilePhoneNumberIsRequired: true,
        }}
        header="header"
        subHeader="subheader"
        updateAccountHolder={vi.fn()}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByShadowLabelText("First Name")).toHaveValue("first");
    expect(screen.getByShadowLabelText("Middle Name")).toHaveValue("middle");
    expect(screen.getByShadowLabelText("Last Name")).toHaveValue("last");
    expect(screen.getByShadowLabelText("Address")).toHaveValue("address");
    expect(screen.getByShadowLabelText("City")).toHaveValue("city");
    expect(
      result.container.querySelector('vega-input-select[id="state"]')
    ).toHaveValue("AL");
    expect(screen.getByShadowLabelText("Postal Code")).toHaveValue("12345");
    expect(
      result.container.querySelector('vega-input-select[id="country"]')
    ).toHaveValue("US");
  });

  it("renders input fields as required", async () => {
    const result = render(
      <AccountHolderForm
        billingInformationDefault={{
          business: "",
          firstName: "first",
          middleName: "middle",
          lastName: "last",
          address: "address",
          city: "city",
          state: "Alabama",
          postal: "12345",
          country: "US",
        }}
        merchantConfigurations={{
          firstNameIsRequired: true,
          middleNameIsRequired: true,
          lastNameIsRequired: true,
          addressIsRequired: true,
          cityIsRequired: true,
          stateIsRequired: true,
          zipIsRequired: true,
          phoneNumberIsRequired: true,
          emailIsRequired: true,
          mobilePhoneNumberIsRequired: true,
        }}
        header="header"
        subHeader="subheader"
        updateAccountHolder={vi.fn()}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(
      result.container.querySelector('vega-input[id="firstName"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="middleName"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="lastName"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="address"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="city"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input-select[id="state"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="postal"]')
    ).vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input-select[id="country"]')
    ).vegaToBeRequired();
  });

  it("renders input fields as not required", async () => {
    const result = render(
      <AccountHolderForm
        billingInformationDefault={{
          business: "",
          firstName: "first",
          middleName: "middle",
          lastName: "last",
          address: "address",
          city: "city",
          state: "Alabama",
          postal: "12345",
          country: "US",
        }}
        merchantConfigurations={{
          firstNameIsRequired: false,
          middleNameIsRequired: false,
          lastNameIsRequired: false,
          addressIsRequired: false,
          cityIsRequired: false,
          stateIsRequired: false,
          zipIsRequired: false,
          phoneNumberIsRequired: false,
          emailIsRequired: false,
          mobilePhoneNumberIsRequired: false,
        }}
        header="header"
        subHeader="subheader"
        updateAccountHolder={vi.fn()}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(
      result.container.querySelector('vega-input[id="firstName"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="middleName"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="lastName"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="address"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="city"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input-select[id="state"]')
    ).not.vegaToBeRequired();
    expect(
      result.container.querySelector('vega-input[id="postal"]')
    ).not.vegaToBeRequired();
  });
});
