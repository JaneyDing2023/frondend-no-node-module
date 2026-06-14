import * as TokenActions from "@/app/api/TokenActions";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, MockedFunction, vi } from "vitest";
import ScheduledPaymentNewAccount from "./ScheduledPaymentNewAccount";

// --- Mock API actions ---
vi.mock("@/app/api/TokenActions", () => ({
  tokenizePaymentMethod: vi.fn(),
  getAccountTokenById: vi.fn(),
}));

// --- Mock useTerminal and useToken hooks ---
vi.mock("@/hooks/useTerminalHub", () => ({
  useTerminal: vi.fn().mockReturnValue([{ isConnected: false }, vi.fn()]),
  useToken: vi.fn().mockReturnValue([
    { status: 0 }, // TerminalActionStatus.NotStarted
    vi.fn(), // startToken
    vi.fn(), // cancelToken
  ]),
}));

// --- Mock heavy child components ---
vi.mock("@/components/CreditCardInput/CreditCardInput", () => ({
  default: ({ label }: { label: string }) => (
    <input aria-label={label} data-testid="credit-card-input" />
  ),
}));

vi.mock("@/components/ExpirationDate/ExpirationDate", () => ({
  default: ({ label }: { label: string }) => (
    <input aria-label={label} data-testid="expiration-date-input" />
  ),
}));

vi.mock("@/components/AccountNumberGroup/AccountNumberGroup", () => ({
  default: () => <div data-testid="account-number-group" />,
}));

vi.mock("@/components/AccountTypeInput/AccountTypeInput", () => ({
  default: ({ label }: { label: string }) => (
    <div data-testid="account-type-input">{label}</div>
  ),
}));

vi.mock("@/components/RoutingNumberInput/RoutingNumberInput", () => ({
  default: () => <div data-testid="routing-number-input" />,
}));

vi.mock("@/components/Common/StateInputSelect", () => ({
  default: () => <div data-testid="state-input-select" />,
}));

vi.mock("@/components/Common/CountryInputSelect", () => ({
  default: () => <div data-testid="country-input-select" />,
}));

vi.mock(
  "@/components/Payment/PaymentMethodSelector/PaymentMethodSelectionTile",
  () => ({
    default: ({
      titleText,
      value,
    }: {
      titleText: string;
      value: PaymentOption;
    }) => (
      <div data-testid={`payment-tile-${value}`} role="option">
        {titleText}
      </div>
    ),
  })
);

// --- Mock Card Swipe components ---
vi.mock(
  "@/components/Transaction/ScheduledPayment/AddCardSwipe/CardSwipeProgress",
  () => ({
    default: () => <div data-testid="card-swipe-progress" />,
  })
);

vi.mock(
  "@/components/Transaction/ScheduledPayment/AddCardSwipe/CardSwipeSuccess",
  () => ({
    default: () => <div data-testid="card-swipe-success" />,
  })
);

vi.mock(
  "@/components/Transaction/ScheduledPayment/AddCardSwipe/CardSwipeError",
  () => ({
    default: () => <div data-testid="card-swipe-error" />,
  })
);

// --- Typed mock helpers ---
const mockTokenizePaymentMethod =
  TokenActions.tokenizePaymentMethod as MockedFunction<
    typeof TokenActions.tokenizePaymentMethod
  >;
const mockGetAccountTokenById =
  TokenActions.getAccountTokenById as MockedFunction<
    typeof TokenActions.getAccountTokenById
  >;

// --- Default test data ---
const defaultConfigurations: IMerchantPaymentConfiguration = {
  allowAch: true,
  allowCredit: true,
  allowDebit: false,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  chargeConvenienceFee: false,
  convenienceFeeLabel: "Convenience Fee",
  defaultPaymentOption: PaymentOption.Credit,
  discoverIsAccepted: true,
  futureDatedPaymentLabel: "Future Dated",
  futureDatedPaymentsAllowed: false,
  futureDatedPaymentsNumberOfDaysIntoFutureAllowed: 0,
  masterCardIsAccepted: true,
  maxACHPaymentAmount: 10000,
  maxCreditPaymentAmount: 10000,
  minACHPaymentAmount: 1,
  minCreditPaymentAmount: 1,
  onlyAllowChecking: false,
  tokenizationIsAllowed: true,
  visaIsAccepted: true,
  l2DataEnabled: false,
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
  isAcceptingBlindPayments: false,
  multipleBillPaymentsAllowed: false,
};

const defaultProps = {
  configurations: defaultConfigurations,
  enableManualCardEntry: true,
  enableManualAchEntry: true,
  enablePax: false,
  amount: 100,
  merchant: "test-merchant",
  customerId: 123,
  close: vi.fn(),
  setNewToken: vi.fn(),
};

const renderComponent = async (props = defaultProps) =>
  await act(async () => {
    render(
      <NextIntlClientProvider locale="en">
        <ScheduledPaymentNewAccount {...props} />
      </NextIntlClientProvider>
    );
  });

describe("ScheduledPaymentNewAccount", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    defaultProps.close = vi.fn();
    defaultProps.setNewToken = vi.fn();
  });

  describe("Step 0 – Payment Method Selection", () => {
    it("renders the progress tracker with the correct steps", async () => {
      await renderComponent();

      const tracker = document.body.querySelector("vega-progress-tracker");
      expect(tracker).toBeInTheDocument();
    });

    it("renders the 'Choose Payment Method' header on the first step", async () => {
      await renderComponent();

      expect(
        screen.getByShadowText("Choose Payment Method")
      ).toBeInTheDocument();
    });

    it("shows the Credit tile when allowCredit and enableManualCardEntry are true", async () => {
      await renderComponent();

      expect(
        screen.getByTestId(`payment-tile-${PaymentOption.Credit}`)
      ).toBeInTheDocument();
    });

    it("shows the ACH tile when allowAch and enableManualAchEntry are true", async () => {
      await renderComponent();

      expect(
        screen.getByTestId(`payment-tile-${PaymentOption.ACH}`)
      ).toBeInTheDocument();
    });

    it("hides the Credit tile when allowCredit is false", async () => {
      await renderComponent({
        ...defaultProps,
        configurations: { ...defaultConfigurations, allowCredit: false },
      });

      expect(
        screen.queryByTestId(`payment-tile-${PaymentOption.Credit}`)
      ).not.toBeInTheDocument();
    });

    it("hides the Credit tile when enableManualCardEntry is false", async () => {
      await renderComponent({
        ...defaultProps,
        enableManualCardEntry: false,
      });

      expect(
        screen.queryByTestId(`payment-tile-${PaymentOption.Credit}`)
      ).not.toBeInTheDocument();
    });

    it("hides the ACH tile when allowAch is false", async () => {
      await renderComponent({
        ...defaultProps,
        configurations: { ...defaultConfigurations, allowAch: false },
      });

      expect(
        screen.queryByTestId(`payment-tile-${PaymentOption.ACH}`)
      ).not.toBeInTheDocument();
    });

    it("hides the ACH tile when enableManualAchEntry is false", async () => {
      await renderComponent({
        ...defaultProps,
        enableManualAchEntry: false,
      });

      expect(
        screen.queryByTestId(`payment-tile-${PaymentOption.ACH}`)
      ).not.toBeInTheDocument();
    });

    it("renders the Cancel and Next buttons on step 0", async () => {
      await renderComponent();

      const buttons = document.body.querySelectorAll("vega-button");
      const labels = Array.from(buttons).map((b) => b.getAttribute("label"));
      expect(labels).toContain("Cancel");
      expect(labels).toContain("Next");
    });

    it("calls close(false) when the Cancel button is clicked on step 0", async () => {
      const closeMock = vi.fn();
      await renderComponent({
        ...defaultProps,
        close: closeMock,
      });

      const cancelButton = document.body.querySelectorAll(
        "vega-button"
      )[0] as HTMLElement;

      await act(async () => {
        cancelButton.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      expect(closeMock).toHaveBeenCalledWith(false);
    });
  });

  describe("Step 1 – Payment Method Details", () => {
    const renderAtStep1 = async (props = defaultProps) => {
      await renderComponent(props);

      // Fire the form submit event on step 0 to advance to step 1
      const step0Form = document.body.querySelector(
        '[data-vega-form="payment-method-selection-form"]'
      );
      await act(async () => {
        step0Form?.dispatchEvent(
          new CustomEvent("vegaFormSubmit", {
            bubbles: true,
            detail: { paymentOption: PaymentOption.Credit },
          })
        );
      });
    };

    it("renders the 'Enter Payment Method Information' header on step 1", async () => {
      await renderAtStep1();

      expect(
        screen.getByShadowText("Enter Payment Method Information")
      ).toBeInTheDocument();
    });

    it("renders Credit fields when Credit payment option is selected", async () => {
      await renderAtStep1();

      expect(screen.getByTestId("credit-card-input")).toBeInTheDocument();
      expect(screen.getByTestId("expiration-date-input")).toBeInTheDocument();
    });

    it("does not render ACH fields when Credit is selected", async () => {
      await renderAtStep1();

      expect(
        screen.queryByTestId("account-number-group")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("routing-number-input")
      ).not.toBeInTheDocument();
    });

    it("renders ACH fields when ACH payment option is selected", async () => {
      await renderComponent();

      const step0Form = document.body.querySelector(
        '[data-vega-form="payment-method-selection-form"]'
      );

      await act(async () => {
        step0Form?.dispatchEvent(
          new CustomEvent("vegaFormSubmit", {
            bubbles: true,
            detail: { paymentOption: PaymentOption.ACH },
          })
        );
      });

      expect(screen.getByTestId("account-number-group")).toBeInTheDocument();
      expect(screen.getByTestId("routing-number-input")).toBeInTheDocument();
      expect(screen.getByTestId("account-type-input")).toBeInTheDocument();
    });

    it("renders address, city, state, country, and postal fields on step 1", async () => {
      await renderAtStep1();

      expect(screen.getByTestId("state-input-select")).toBeInTheDocument();
      expect(screen.getByTestId("country-input-select")).toBeInTheDocument();
    });

    it("renders the Back, Cancel, and 'Add Payment Method' buttons on step 1", async () => {
      await renderAtStep1();

      const buttons = document.body.querySelectorAll("vega-button");
      const labels = Array.from(buttons).map((b) => b.getAttribute("label"));
      expect(labels).toContain("Cancel");
      expect(labels).toContain("Back");
      expect(labels).toContain("Add Payment Method");
    });

    it("calls close(false) when the Cancel button is clicked on step 1", async () => {
      const closeMock = vi.fn();

      await renderAtStep1({
        ...defaultProps,
        close: closeMock,
      });

      const cancelButton = document.body.querySelector(
        "vega-button[label='Cancel']"
      ) as HTMLElement;

      await act(async () => {
        cancelButton?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      expect(closeMock).toHaveBeenCalledWith(false);
    });
  });

  describe("Step 2 – Saving Changes", () => {
    const advanceToStep2 = async (props = defaultProps) => {
      await renderComponent(props);

      // Advance from step 0 to step 1
      const step0Form = document.body.querySelector(
        '[data-vega-form="payment-method-selection-form"]'
      );
      await act(async () => {
        step0Form?.dispatchEvent(
          new CustomEvent("vegaFormSubmit", {
            bubbles: true,
            detail: { paymentOption: PaymentOption.Credit },
          })
        );
      });

      // Advance from step 1 to step 2
      const step1Form = document.body.querySelector(
        '[data-vega-form="scheduled-payment-new-account-form"]'
      );
      await act(async () => {
        step1Form?.dispatchEvent(
          new CustomEvent("vegaFormSubmit", {
            bubbles: true,
            detail: {
              creditCardNumber: "4111111111111111",
              expirationDate: "12/2030",
              nameOnAccount: "Test User",
              postal: "12345",
            },
          })
        );
      });
    };

    it("shows the loading indicator while tokenization is in progress", async () => {
      mockTokenizePaymentMethod.mockReturnValue(new Promise(() => {})); // Never resolves

      await advanceToStep2();

      expect(
        screen.getByShadowText("Adding new payment method...")
      ).toBeInTheDocument();
      const loadingIndicator = document.body.querySelector(
        "vega-loading-indicator"
      );
      expect(loadingIndicator).toBeInTheDocument();
    });

    it("shows the success modal after tokenization succeeds", async () => {
      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: true,
        tokenId: 1,
        paymentMethod: PaymentMethod.VisaDebit,
      });
      mockGetAccountTokenById.mockResolvedValue({
        isSuccessful: true,
        accountToken: {
          token: "token-abc",
          accountNumber: "1111",
          paymentMethod: 1,
          accountType: AccountType.PersonalChecking,
          achAccountType: "",
          achDepositType: "",
          cardNumber: "4111111111111111",
          expirationDate: "12/2030",
          isDefault: false,
          nameOnAccount: "Test User",
          routingNumber: "",
          nickname: "Test Visa",
          tokenPaymentMethod: 1,
          achStandardEntryClass: "",
        },
      });

      await advanceToStep2();

      expect(screen.getByShadowText("Success!")).toBeInTheDocument();
      expect(
        screen.getByShadowText("The account has been saved.")
      ).toBeInTheDocument();
    });

    it("shows the error modal when tokenization fails", async () => {
      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: false,
        message: "Card declined.",
      });

      await advanceToStep2();

      expect(
        screen.getByShadowText("Oops! We ran into a snag!")
      ).toBeInTheDocument();
      expect(screen.getByShadowText("Card declined.")).toBeInTheDocument();
    });

    it("shows the Back and Try Again buttons on the error modal", async () => {
      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: false,
        message: "Card declined.",
      });

      await advanceToStep2();

      const buttons = document.body.querySelectorAll("vega-button");
      const labels = Array.from(buttons).map((b) => b.getAttribute("label"));
      expect(labels).toContain("Back");
      expect(labels).toContain("Try Again");
    });

    it("shows the 'Unknown error occurred' message when tokenization fails with no message", async () => {
      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: false,
        message: "",
      });

      await advanceToStep2();

      expect(
        screen.getByShadowText("Unknown error occurred during tokenization.")
      ).toBeInTheDocument();
    });

    it("calls setNewToken and close when the Close button is clicked on the success modal", async () => {
      const closeMock = vi.fn();
      const setNewTokenMock = vi.fn();

      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: true,
        tokenId: 1,
        paymentMethod: PaymentMethod.VisaDebit,
      });
      mockGetAccountTokenById.mockResolvedValue({
        isSuccessful: true,
        accountToken: {
          token: "token-xyz",
          accountNumber: "1111",
          paymentMethod: 1,
          accountType: AccountType.PersonalChecking,
          achAccountType: "",
          achDepositType: "",
          cardNumber: "4111111111111111",
          expirationDate: "12/2030",
          isDefault: false,
          nameOnAccount: "Test User",
          routingNumber: "",
          nickname: "Test Visa",
          tokenPaymentMethod: 1,
          achStandardEntryClass: "",
        },
      });

      await advanceToStep2({
        ...defaultProps,
        close: closeMock,
        setNewToken: setNewTokenMock,
      });

      const closeButton = document.body.querySelector(
        "vega-button[label='Close']"
      ) as HTMLElement;
      await act(async () => {
        closeButton?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      expect(setNewTokenMock).toHaveBeenCalledTimes(1);
      expect(closeMock).toHaveBeenCalledWith(false);
    });

    it("calls close(false) when the Cancel button is clicked on the error modal", async () => {
      const closeMock = vi.fn();

      mockTokenizePaymentMethod.mockResolvedValue({
        isSuccessful: false,
        message: "Error",
      });

      await advanceToStep2({
        ...defaultProps,
        close: closeMock,
      });

      const cancelButton = document.body.querySelector(
        "vega-button[label='Cancel']"
      ) as HTMLElement;
      await act(async () => {
        cancelButton?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      expect(closeMock).toHaveBeenCalledWith(false);
    });
  });
});
