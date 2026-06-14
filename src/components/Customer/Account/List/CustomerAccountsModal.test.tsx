import CustomerAccountsModal from "@/components/Customer/Account/List/CustomerAccountsModal";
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
      l2DataEnabled: false,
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

vi.mock("@/app/api/CustomerAccountActions", () => ({
  setCustomerDefaultAccount: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
}));

// Mock React.use to return the resolved promise value
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (usable: unknown) => {
      if (usable === customerRequest) {
        return customerResponse;
      }
      if (usable === customerAccountRequest) {
        return customerAccountsResponse;
      }
      if (usable === configurationRequest) {
        return merchantConfigurationResponse;
      }
      if (usable === userGroupRequest) {
        return userGroupResonse;
      }
      if (usable === failedCustomerRequest) {
        return failedMockResponse;
      }

      return usable;
    },
  };
});

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("CustomerAccountsModal", () => {
  it("renders page header component", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountsModal
          customerRequest={customerRequest}
          customerAccountRequest={customerAccountRequest}
          configurationRequest={configurationRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(
      screen.getByShadowText(
        "Edit, delete payment methods, or indicate customer's primary payment method."
      )
    ).toBeDefined();

    expect(
      screen.getByShadowText(`TesterFirst TesterLast's Payment Methods`)
    ).toBeDefined();
  });

  it("renders close button", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountsModal
          customerRequest={customerRequest}
          customerAccountRequest={customerAccountRequest}
          configurationRequest={configurationRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowLabelText("Close")).toBeDefined();
  });

  it("renders manual add button", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountsModal
          customerRequest={customerRequest}
          customerAccountRequest={customerAccountRequest}
          configurationRequest={configurationRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowLabelText("Manually Add")).toBeDefined();
  });

  it("renders swipe card swipe add button", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountsModal
          customerRequest={customerRequest}
          customerAccountRequest={customerAccountRequest}
          configurationRequest={configurationRequest}
          userGroupRequest={userGroupRequest}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowLabelText("Add via Card Swipe")).toBeDefined();
  });

  it("renders error card", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountsModal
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
