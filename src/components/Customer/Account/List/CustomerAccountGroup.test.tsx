import CustomerAccountGroup from "@/components/Customer/Account/List/CustomerAccountGroup";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

/**
 * Setup *
 */
const merchantConfigurations: IMerchantPaymentConfiguration = {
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
  multipleBillPaymentsAllowed: false,
  l2DataEnabled: false,
};

const userGroupResponse: UserGroupResponse = {
  isSuccessful: true,
  group: {
    preventVirtualTerminalAccess: false,
    userGroupId: 1,
    name: "",
    isActive: true,
    createdByHeartlandUserId: null,
    updatedByHeartlandUserId: null,
    redirectOnLogoutOrTimeout: false,
    externalRedirectUrl: "",
    allowUserAdministration: false,
    allowUsersToChangePassword: false,
    passwordChangeExternalUrl: "",
    requireMerchantSelection: false,
    recurringPaymentDisplayName: "",
    useNewVirtualTerminal: false,
    inAppUserGroupMessage: "",
    mobileCashierRolloutDate: null,
    credentialManagerRolloutDate: null,
    cashierRolloutDate: null,
    assignedMerchants: [],
  },
};

const results: ICustomerAccount[] = [
  {
    accountType: AccountType.Credit,
    isDefault: true,
    paymentMethod: PaymentMethod.AmericanExpressCredit,
    accountNumber: "XXXXXXXXXX1004",
    cardNumber: "1004",
    nickname: "1",
    tokenPaymentMethod: TokenPaymentMethod.Credit,
  } as ICustomerAccount,
  {
    accountType: AccountType.Credit,
    isDefault: false,
    paymentMethod: PaymentMethod.VisaDebit,
    accountNumber: "XXXXXXXXXX4526",
    cardNumber: "4526",
    nickname: "2",
    tokenPaymentMethod: TokenPaymentMethod.Debit,
  } as ICustomerAccount,
  {
    accountType: AccountType.PersonalChecking,
    isDefault: false,
    paymentMethod: PaymentMethod.ACHCard,
    accountNumber: "XXXXXXXXXX5454",
    cardNumber: "5454",
    nickname: "3",
    tokenPaymentMethod: TokenPaymentMethod.ACH,
  } as ICustomerAccount,
  {
    accountType: AccountType.BusinessChecking,
    isDefault: false,
    paymentMethod: PaymentMethod.ACH,
    accountNumber: "XXXXXXXXXX2233",
    cardNumber: "2233",
    nickname: "4",
    tokenPaymentMethod: TokenPaymentMethod.ACH,
  } as ICustomerAccount,
];
const achAccounts = results.filter(
  (x: ICustomerAccount) => x.tokenPaymentMethod === TokenPaymentMethod.ACH
);
const creditAccounts = results.filter(
  (x: ICustomerAccount) => x.tokenPaymentMethod === TokenPaymentMethod.Credit
);
const debitAccounts = results.filter(
  (x: ICustomerAccount) => x.tokenPaymentMethod === TokenPaymentMethod.Debit
);

vi.mock("@/app/api/CustomerAccountActions", () => ({
  setCustomerDefaultAccount: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
}));

describe("CustomerAccountGroup", () => {
  it("renders customer account ach", async () => {
    const subtitle = "Below is a list of the customer's ACH payment methods";
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountGroup
          merchantConfigurations={merchantConfigurations}
          customerAccounts={achAccounts}
          title="ACH"
          subtitle={subtitle}
          userGroup={userGroupResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(subtitle)).toBeDefined();
  });

  it("renders customer account credit", async () => {
    const subtitle =
      "Below is a list of the customer's credit card payment methods";
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountGroup
          merchantConfigurations={merchantConfigurations}
          customerAccounts={creditAccounts}
          title="Credit"
          subtitle={subtitle}
          userGroup={userGroupResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(subtitle)).toBeDefined();
  });
  it("renders customer account debit", async () => {
    const subtitle =
      "Below is a list of the customer's debit card payment methods";
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountGroup
          merchantConfigurations={merchantConfigurations}
          customerAccounts={debitAccounts}
          title="Debit"
          subtitle={subtitle}
          userGroup={userGroupResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(subtitle)).toBeDefined();
  });
});
