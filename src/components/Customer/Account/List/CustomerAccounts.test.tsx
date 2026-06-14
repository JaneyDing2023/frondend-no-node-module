import CustomerAccounts from "@/components/Customer/Account/List/CustomerAccounts";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { GetCustomerAccountsResponse } from "@/types/GetCustomerAccountsResponse";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { screen } from "shadow-dom-testing-library";

const merchantConfigurationResponse: MerchantConfigurationResult<IMerchantPaymentConfiguration> =
  {
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
      allowAch: false,
      allowCredit: false,
      allowDebit: false,
      allowManualCardEntry: false,
      americanExpressIsAccepted: false,
      chargeConvenienceFee: false,
      convenienceFeeLabel: "Fee",
      defaultPaymentOption: PaymentOption.ACH,
      discoverIsAccepted: false,
      futureDatedPaymentLabel: "Future",
      futureDatedPaymentsAllowed: false,
      futureDatedPaymentsNumberOfDaysIntoFutureAllowed: 5,
      isAcceptingBlindPayments: true,
      l2DataEnabled: false,
      masterCardIsAccepted: false,
      maxACHPaymentAmount: 2000,
      maxCreditPaymentAmount: 2000,
      minACHPaymentAmount: 10,
      minCreditPaymentAmount: 10,
      multipleBillPaymentsAllowed: true,
      onlyAllowChecking: false,
      tokenizationIsAllowed: false,
      visaIsAccepted: false,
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
    },
  };

const customerAccountsResponse: GetCustomerAccountsResponse = {
  isSuccessful: true,
  creditCardCustomerAccounts: [],
  achCustomerAccounts: [],
  debitCardCustomerAccounts: [],
};

const customerResponse: GetCustomerResponse = {
  isSuccessful: true,
  customer: {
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
  },
};

const userGroupResonse: UserGroupResponse = {
  isSuccessful: true,
  group: {
    userGroupId: 1,
    name: "",
    isActive: false,
    createdByHeartlandUserId: null,
    updatedByHeartlandUserId: null,
    redirectOnLogoutOrTimeout: false,
    externalRedirectUrl: "",
    allowUserAdministration: false,
    allowUsersToChangePassword: false,
    passwordChangeExternalUrl: "",
    requireMerchantSelection: false,
    preventVirtualTerminalAccess: false,
    recurringPaymentDisplayName: "",
    useNewVirtualTerminal: false,
    inAppUserGroupMessage: "",
    mobileCashierRolloutDate: null,
    credentialManagerRolloutDate: null,
    cashierRolloutDate: null,
    assignedMerchants: [],
  },
};

const failedMockResponse: GetCustomerResponse = {
  isSuccessful: false,
  message: "Error retrieving customer information.",
};

const failedCustomerRequest = new Promise<GetCustomerResponse>((resolve) =>
  resolve(failedMockResponse)
);

const customerRequest = new Promise<GetCustomerResponse>((resolve) =>
  resolve(customerResponse)
);

const customerAccountRequest = new Promise<GetCustomerAccountsResponse>(
  (resolve) => resolve(customerAccountsResponse)
);

const userGroupRequest = new Promise<UserGroupResponse>((resolve) =>
  resolve(userGroupResonse)
);

const configurationRequest = new Promise<
  MerchantConfigurationResult<IMerchantPaymentConfiguration>
>((resolve) => resolve(merchantConfigurationResponse));

// Mock React.use function
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === customerRequest) {
        return customerResponse;
      }
      if (promise === customerAccountRequest) {
        return customerAccountsResponse;
      }
      if (promise === configurationRequest) {
        return merchantConfigurationResponse;
      }
      if (promise === userGroupRequest) {
        return userGroupResonse;
      }
      if (promise === failedCustomerRequest) {
        return failedMockResponse;
      }

      return promise;
    },
  };
});

vi.mock("@/app/api/CustomerAccountActions", () => ({
  setCustomerDefaultAccount: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
}));

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("CustomerAccounts", () => {
  it("renders customer accounts", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccounts
          customerRequest={customerRequest}
          configurationRequest={configurationRequest}
          customerAccountRequest={customerAccountRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText(
        "Edit, delete payment methods, or indicate customer's primary payment method."
      )
    ).toBeDefined();

    const customerResult = await customerResponse;
    expect(
      screen.getByShadowText(
        customerResult.isSuccessful
          ? `${customerResult.customer.firstName} ${customerResult.customer.lastName}'s Payment Methods`
          : ""
      )
    ).toBeDefined();
  });

  it("renders add payment method button", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccounts
          customerRequest={customerRequest}
          configurationRequest={configurationRequest}
          customerAccountRequest={customerAccountRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("New Payment Method")).toBeDefined();
  });

  it("renders error card", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccounts
          customerRequest={failedCustomerRequest}
          customerAccountRequest={customerAccountRequest}
          configurationRequest={configurationRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(
      screen.getByShadowText("Error retrieving customer information.")
    ).toBeDefined();
  });
});
