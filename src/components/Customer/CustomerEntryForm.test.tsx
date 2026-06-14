import CustomerEntryForm from "@/components/Customer/CustomerEntryForm";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const customer: ICustomer = {
  customerId: 1,
  firstName: "TesterFirst",
  middleName: "TesterMiddle",
  lastName: "TesterLast",
  email: "test@email.com",
  address: "111 Road",
  country: "US",
  city: "My Town",
  state: "AL",
  postal: "12345",
  phone: "8005555555",
  phoneCountry: "US",
  mobilePhone: "8003333333",
  mobilePhoneCountry: "US",
  preferredContactMethod: "Email",
  merchantCustomerId: "12345-Cust",
  createDateUTC: new Date(),
};

const requiredPayorConfiguration: IMerchantRequiredPayorFieldConfiguration = {
  businessNameIsRequired: false,
  businessNameIsVisible: false,
  cityIsRequired: true,
  emailIsRequired: true,
  firstNameIsRequired: true,
  lastNameIsRequired: true,
  middleNameIsRequired: true,
  phoneNumberIsRequired: true,
  stateIsRequired: true,
  zipIsRequired: true,
  addressIsRequired: true,
  mobilePhoneNumberIsRequired: true,
};

describe("CustomerEntryForm", () => {
  it("renders with value when passed a customer", async () => {
    const result = render(
      <CustomerEntryForm
        customer={customer}
        customerUpdater={vi.fn()}
        merchantConfigurations={requiredPayorConfiguration}
      />
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowLabelText("First Name")).toHaveValue(
      customer.firstName
    );
    expect(screen.getByShadowLabelText("Middle Name")).toHaveValue(
      customer.middleName
    );
    expect(screen.getByShadowLabelText("Last Name")).toHaveValue(
      customer.lastName
    );
    expect(screen.getByShadowLabelText("Address")).toHaveValue(
      customer.address
    );
    expect(screen.getByShadowLabelText("City")).toHaveValue(customer.city);
    expect(
      result.container.querySelector(`vega-input-select[id="state"]`)
    ).toHaveValue(customer.state);
    expect(
      result.container.querySelector(`vega-input-select[id="country"]`)
    ).toHaveValue(customer.country);
    expect(screen.getByShadowLabelText("Postal Code")).toHaveValue(
      customer.postal
    );
    expect(screen.getByShadowLabelText("Email Address")).toHaveValue(
      customer.email
    );
    expect(
      result.container.querySelector(
        `vega-input-phone-number[label="Alternate Phone Number"]`
      )
    ).toHaveValue(customer.phone);
    expect(
      result.container.querySelector(
        `vega-input-phone-number[label="Mobile Phone Number"]`
      )
    ).toHaveValue(customer.mobilePhone);
  });
});
