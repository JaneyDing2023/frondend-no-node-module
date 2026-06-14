import CustomerAccount from "@/components/Customer/Account/List/CustomerAccount";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

/**
 * Setup *
 */
const account: ICustomerAccount = {
  accountType: AccountType.BusinessChecking,
  isDefault: true,
  paymentMethod: PaymentMethod.ACH,
  accountNumber: "XXXXXXXXXX2233",
  cardNumber: "2233",
  nickname: "4",
  tokenPaymentMethod: TokenPaymentMethod.ACH,
  achAccountType: "checking",
  achDepositType: "",
  address: "123 testing street",
  city: "Test",
  country: "US",
  email: "test@test.com",
  expirationDate: "",
  firstName: "Tester",
  middleName: "C",
  lastName: "Tester",
  nameOnAccount: "Tester Tester",
  phone: "999 999 9999",
  phoneCountry: "US",
  postal: "99999",
  routingNumber: "999999999",
  state: "TestState",
  token: "123",
};
const merchantConfigurations: IMerchantPaymentConfiguration = {
  allowAch: true,
  allowCredit: true,
  allowDebit: true,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  chargeConvenienceFee: true,
  convenienceFeeLabel: "Fee",
  defaultPaymentOption: PaymentOption.Credit,
  discoverIsAccepted: true,
  futureDatedPaymentLabel: "Schedule Payment",
  futureDatedPaymentsAllowed: true,
  futureDatedPaymentsNumberOfDaysIntoFutureAllowed: 10,
  isAcceptingBlindPayments: true,
  l2DataEnabled: false,
  masterCardIsAccepted: true,
  maxACHPaymentAmount: 100,
  maxCreditPaymentAmount: 100,
  minACHPaymentAmount: 1,
  minCreditPaymentAmount: 1,
  multipleBillPaymentsAllowed: true,
  onlyAllowChecking: true,
  tokenizationIsAllowed: true,
  visaIsAccepted: true,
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
};

vi.mock("@/app/api/CustomerAccountActions", () => ({
  setCustomerDefaultAccount: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
}));

describe("CustomerAccount", () => {
  it("renders customer account ACH", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccount
          customerAccount={account}
          merchantConfigurations={merchantConfigurations}
          showPayNow={true}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("ACH")).toBeDefined();
    expect(screen.getByShadowText("ending in 2233")).toBeDefined();
    expect(screen.findByShadowLabelText("Pay Bill")).toBeDefined();
  });

  it("renders customer primary account", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccount
          customerAccount={account}
          merchantConfigurations={merchantConfigurations}
          showPayNow={true}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Primary Payment Method")).toBeDefined();
  });

  it("renders customer non-primary account", async () => {
    account.isDefault = false;
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccount
          customerAccount={account}
          merchantConfigurations={merchantConfigurations}
          showPayNow={true}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Primary Payment Method")).toBeNull();
  });

  it("does not render pay bill button when userGroup is not successful", async () => {
    account.isDefault = false;

    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccount
          customerAccount={account}
          merchantConfigurations={merchantConfigurations}
          showPayNow={false}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    const payBillButton = screen.queryByShadowLabelText("Pay Bill");
    expect(payBillButton).toBeNull();
  });
});
