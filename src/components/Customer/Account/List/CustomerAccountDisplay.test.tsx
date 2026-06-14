import CustomerAccountDisplay from "@/components/Customer/Account/List/CustomerAccountDisplay";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { ICustomer } from "@/types/ICustomer";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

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
};

const customerDetail: ICustomer = {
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

vi.mock("@/app/api/CustomerAccountActions", () => ({
  setCustomerDefaultAccount: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
}));

describe("CustomerAccountDisplay", () => {
  it("renders component", async () => {
    render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountDisplay
          customer={customerDetail}
          creditAccounts={[]}
          debitAccounts={[]}
          achAccounts={[]}
          configurations={merchantConfigurations}
          onClose={vi.fn()}
          headerSlot={vi.fn(() => (
            <div>Header</div>
          ))}
        />
      </NextIntlClientProvider>
    );
    expect(screen.getByShadowText("No payment methods added.")).toBeDefined();
    expect(
      screen.getByShadowText(
        'Select "New payment method" to add a payment method for this customer.'
      )
    ).toBeDefined();
  });
});
