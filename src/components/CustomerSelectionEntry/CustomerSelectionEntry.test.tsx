import CustomerSelectionEntry from "@/components/CustomerSelectionEntry/CustomerSelectionEntry";
import { ICustomer } from "@/types/ICustomer";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const merchantConfiguration: MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration> =
  {
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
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
      businessNameIsRequired: false,
      businessNameIsVisible: false,
    },
  };

const customer: ICustomer = {
  customerId: 4182,
  country: "US",
  address: "123 testing road",
  city: "St Augustine",
  state: "TN",
  postal: "32084",
  mobilePhone: "9318675309",
  mobilePhoneCountry: "US",
  preferredContactMethod: "",
  merchantCustomerId: "",
  createDateUTC: new Date(),
  firstName: "TestFirstName",
  lastName: "TestLastName",
  middleName: "TestMiddleName",
  email: "test@example.net",
  phone: "9318675309",
  phoneCountry: "US",
};

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
  getCustomers: vi.fn(),
}));

describe("CustomerSelectionEntry", () => {
  it("renders title", async () => {
    await act(async () => {
      const result = render(
        <CustomerSelectionEntry
          footer={<></>}
          currentRadioValue={"existing"}
          merchantConfigurations={merchantConfiguration.merchantConfigValues}
          savedCustomer={customer}
          onSubmit={vi.fn()}
        />
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.getByShadowText("Select a Customer")).toBeDefined();
  });

  // it("renders customer entry form", async () => {
  //   const result = render(
  //     <CustomerSelectionEntry
  //       footer={<></>}
  //       currentRadioValue="new"
  //       merchantConfigurations={merchantConfiguration.merchantConfigValues}
  //       savedCustomer={customer}
  //       onSubmit={vi.fn()}
  //     />
  //   );

  //   await act(async () => {
  //     await waitForVegaReady(result, 1000);
  //   });

  //   expect(screen.getByShadowLabelText("First Name")).toHaveValue(
  //     customer.firstName
  //   );
  //   expect(screen.getByShadowLabelText("Middle Name")).toHaveValue(
  //     customer.middleName
  //   );
  //   expect(screen.getByShadowLabelText("Last Name")).toHaveValue(
  //     customer.lastName
  //   );
  //   expect(screen.getByShadowLabelText("Address")).toHaveValue(
  //     customer.address
  //   );
  //   expect(
  //     result.container.querySelector(`vega-input-select[id="country"]`)
  //   ).toHaveValue(customer.country);
  //   expect(
  //     result.container.querySelector(`vega-input-select[id="state"]`)
  //   ).toHaveValue(customer.state);
  //   expect(screen.getByShadowLabelText("City")).toHaveValue(customer.city);
  //   expect(screen.getByShadowLabelText("Email Address")).toHaveValue(
  //     customer.email
  //   );
  //   expect(screen.getByShadowLabelText("Postal Code")).toHaveValue(
  //     customer.postal
  //   );
  //   expect(
  //     result.container.querySelector(
  //       `vega-input-phone-number[id="mobilePhone"]`
  //     )
  //   ).toHaveValue(customer.mobilePhone);
  //   expect(
  //     result.container.querySelector(`vega-input-phone-number[id="phone"]`)
  //   ).toHaveValue(customer.phone);
  // });
});
