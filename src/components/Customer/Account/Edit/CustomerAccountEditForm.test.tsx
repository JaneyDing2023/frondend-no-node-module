import CustomerAccountEditForm from "@/components/Customer/Account/Edit/CustomerAccountEditForm";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { VegaBox } from "@globalpayments/vega-react";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

const merchantAccountConfiguration: IMerchantAccountConfiguration = {
  tokenizationIsAllowed: true,
  allowAch: true,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  discoverIsAccepted: true,
  masterCardIsAccepted: true,
  visaIsAccepted: true,
  onlyAllowChecking: false,
  defaultPaymentOption: "Credit",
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

const customerAccount: ICustomerAccount = {
  accountNumber: "1234",
  accountType: AccountType.Credit,
  achAccountType: "",
  achDepositType: "",
  cardNumber: "5454",
  expirationDate: "12/2029",
  isDefault: true,
  nameOnAccount: "Tester Test",
  nickname: "123-221-244",
  paymentMethod: PaymentMethod.MastercardCredit,
  routingNumber: "",
  token: "",
  tokenPaymentMethod: TokenPaymentMethod.Unassigned,
};

vi.mock("@/app/api/CustomerAccountActions", () => ({
  updateCustomerAccount: vi.fn(),
}));

describe("CustomerAccountEditForm", () => {
  it("renders component on step 1", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountEditForm
          customerAccount={customerAccount}
          merchantConfigurations={merchantAccountConfiguration}
          headerSlotRender={(children) => (
            <VegaBox margin={{ bottom: "size-16" }}>{children}</VegaBox>
          )}
          onBack={() => {}}
          onCancel={() => {}}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Edit Payment Method")).toBeDefined();
    expect(
      screen.getByShadowText(
        "Edit customer's Mastercard Credit payment method."
      )
    );
    expect(screen.getAllByShadowText("Payment Method")).toBeDefined();
    expect(screen.getAllByShadowText("Billing Address")).toBeDefined();
    expect(screen.getAllByShadowText("Contact Information")).toBeDefined();
    expect(screen.getAllByShadowText("Saving Changes")).toBeDefined();
  });
});
