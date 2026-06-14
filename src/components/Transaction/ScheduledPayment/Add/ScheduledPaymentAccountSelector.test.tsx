import * as FeeActions from "@/app/api/FeeActions";
import { IMerchantPaymentConfiguration } from "@/types/configurations";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { act, render, waitFor } from "@testing-library/react";
import { NumberFormatOptions } from "next-intl";
import { Dispatch, SetStateAction } from "react";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, MockedFunction, vi } from "vitest";
import ScheduledPaymentAccountSelector from "./ScheduledPaymentAccountSelector";
import { ICustomerAccountTracked } from "./SetupPage.types";

vi.mock("@/app/api/FeeActions", () => ({
  getSavedAccountFeeAsync: vi.fn(),
}));

vi.mock("next-intl", () => ({
  useFormatter: () => ({
    number: (value: number, options: NumberFormatOptions) => {
      if (options?.style === "currency") {
        return `$${value.toFixed(2)}`;
      }
      return value.toString();
    },
  }),
}));

vi.mock(
  "@/components/Payment/PaymentMethodSelector/SavedPaymentMethodSelectionTile",
  () => ({
    default: function MockSavedPaymentMethodSelectionTile({
      value,
      accountLast4,
    }: {
      value: string;
      accountLast4: string;
    }) {
      return (
        <div data-testid={`payment-tile-${value}`}>
          Payment Method: {value} - Last 4: {accountLast4}
        </div>
      );
    },
  })
);

const mockGetSavedAccountFeeAsync =
  FeeActions.getSavedAccountFeeAsync as MockedFunction<
    typeof FeeActions.getSavedAccountFeeAsync
  >;

// --- Default test data ---

const defaultMerchantConfig: IMerchantPaymentConfiguration = {
  allowAch: true,
  allowCredit: true,
  allowDebit: true,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  chargeConvenienceFee: true,
  convenienceFeeLabel: "Convenience Fee",
  defaultPaymentOption: PaymentOption.Credit,
  discoverIsAccepted: true,
  futureDatedPaymentLabel: "Future Dated",
  futureDatedPaymentsAllowed: true,
  futureDatedPaymentsNumberOfDaysIntoFutureAllowed: 30,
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

const makeAccount = (
  nickname: string,
  accountNumber: string,
  paymentMethod: PaymentMethod = PaymentMethod.VISACredit
): ICustomerAccountTracked => ({
  nickname,
  accountNumber,
  paymentMethod,
  accountType: AccountType.Credit,
  achAccountType: "",
  achDepositType: "",
  cardNumber: accountNumber,
  expirationDate: "12/2030",
  isDefault: false,
  nameOnAccount: "Test User",
  routingNumber: "",
  token: "tok_123",
  tokenPaymentMethod: TokenPaymentMethod.Credit,
  isNew: false,
  achStandardEntryClass: "",
});

const visaAccount = makeAccount(
  "My Visa",
  "4111111111111111",
  PaymentMethod.VISACredit
);
const achAccount = makeAccount("My ACH", "123456789", PaymentMethod.ACH);

const defaultProps = {
  configurations: defaultMerchantConfig,
  paymentAmount: 100,
  finalPaymentAmount: 100,
  paymentAccounts: [visaAccount],
  merchant: "test-merchant",
  selectedAccount: undefined,
  accountFee: undefined,
  accountFinalFee: undefined,
  loadingSavedAccounts: false,
  isFeeLoading: false,
  error: undefined,
  isSelectionRequired: true,
  setSelectedAccount: vi.fn(),
  setAccountFee: vi.fn(),
  setAccountFinalFee: vi.fn(),
  setFeeIsLoading: vi.fn(),
};

interface IRenderProps {
  configurations: IMerchantPaymentConfiguration;
  paymentAmount?: number;
  finalPaymentAmount?: number;
  paymentAccounts: ICustomerAccountTracked[];
  merchant: string;
  selectedAccount?: ICustomerAccountTracked;
  accountFee?: number;
  accountFinalFee?: number;
  loadingSavedAccounts?: boolean;
  isFeeLoading: boolean;
  error?: string;
  isSelectionRequired: boolean;
  setSelectedAccount: Dispatch<
    SetStateAction<ICustomerAccountTracked | undefined>
  >;
  setAccountFee: Dispatch<SetStateAction<number | undefined>>;
  setAccountFinalFee: Dispatch<SetStateAction<number | undefined>>;
  setFeeIsLoading: Dispatch<SetStateAction<boolean>>;
}

const renderComponent = async (props: IRenderProps) => {
  await act(async () =>
    render(<ScheduledPaymentAccountSelector {...defaultProps} {...props} />)
  );
};

describe("ScheduledPaymentAccountSelector", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSavedAccountFeeAsync.mockResolvedValue({
      isSuccessful: true,
      convenienceFee: 2.5,
    });
  });

  // ---------------------------------------------------------------------------
  describe("Initial Render", () => {
    it("renders payment tiles for each payment account", async () => {
      await renderComponent({
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      expect(screen.getByTestId("payment-tile-My Visa")).toBeDefined();
      expect(screen.getByTestId("payment-tile-My ACH")).toBeDefined();
    });

    it("renders an empty state card when there are no payment accounts", async () => {
      await renderComponent({
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      const emptyText = screen.getAllByShadowText("No payment methods found.");
      expect(emptyText.length).toBeGreaterThan(0);
    });

    it("shows the 'select a payment method' fee prompt when no fee has been loaded", async () => {
      await renderComponent({
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      const promptText = screen.getAllByShadowText(
        /Select a payment method to see Convenience Fee amount/i
      );
      expect(promptText.length).toBeGreaterThan(0);
    });

    it("renders the 'Can't use a payment method?' hint when accounts exist", async () => {
      await renderComponent({} as IRenderProps);

      const hint = screen.getAllByShadowText(/Can't use a payment method/i);
      expect(hint.length).toBeGreaterThan(0);
    });

    it("shows a loading indicator while saved accounts are being fetched", async () => {
      await renderComponent({
        loadingSavedAccounts: true,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        const loadingText = screen.getAllByShadowText(
          /Loading customer accounts/i
        );
        expect(loadingText.length).toBeGreaterThan(0);
      });
    });
  });

  // ---------------------------------------------------------------------------
  describe("Fee Display", () => {
    it("shows a loading indicator while fees are being calculated", async () => {
      await renderComponent({
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: true,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        const loadingText = screen.getAllByShadowText(
          /Calculating Convenience Fee/i
        );
        expect(loadingText.length).toBeGreaterThan(0);
      });
    });

    it("fetches fee when a pre-selected account has no loaded fee", async () => {
      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        expect(mockGetSavedAccountFeeAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            paymentMethod: PaymentMethod.VISACredit,
            baseAmount: 100,
          }),
          "test-merchant"
        );
      });
    });

    it("calls setAccountFee with the returned fee on success", async () => {
      const setAccountFee = vi.fn();
      const setFeeIsLoading = vi.fn();

      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: setAccountFee,
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: setFeeIsLoading,
      });

      await waitFor(() => {
        expect(setAccountFee).toHaveBeenCalledWith(2.5);
      });
    });
  });

  // ---------------------------------------------------------------------------
  describe("Final Payment Fee", () => {
    it("displays an additional final fee line when finalPaymentAmount differs from paymentAmount", async () => {
      mockGetSavedAccountFeeAsync
        .mockResolvedValueOnce({ isSuccessful: true, convenienceFee: 2.5 })
        .mockResolvedValueOnce({ isSuccessful: true, convenienceFee: 1.0 });

      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        paymentAmount: 100,
        finalPaymentAmount: 50,
        configurations: defaultMerchantConfig,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        expect(mockGetSavedAccountFeeAsync).toHaveBeenCalledTimes(2);
      });

      // Two separate fee calls should have been made
      expect(mockGetSavedAccountFeeAsync).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ baseAmount: 100 }),
        "test-merchant"
      );
      expect(mockGetSavedAccountFeeAsync).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ baseAmount: 50 }),
        "test-merchant"
      );
    });

    it("does not make a second fee request when finalPaymentAmount equals paymentAmount", async () => {
      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        paymentAmount: 100,
        finalPaymentAmount: 100,
        configurations: defaultMerchantConfig,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        expect(mockGetSavedAccountFeeAsync).toHaveBeenCalledTimes(1);
      });
    });
  });

  // ---------------------------------------------------------------------------
  describe("Fee Error Handling", () => {
    it("shows an error message when fee calculation fails", async () => {
      mockGetSavedAccountFeeAsync.mockResolvedValue({
        isSuccessful: false,
        message: "Fee service unavailable",
      });

      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        const errorText = screen.getAllByShadowText(/Fee service unavailable/i);
        expect(errorText.length).toBeGreaterThan(0);
      });
    });

    it("shows a 'Try again' button when there is a fee error", async () => {
      mockGetSavedAccountFeeAsync.mockResolvedValue({
        isSuccessful: false,
        message: "Network error",
      });

      await renderComponent({
        selectedAccount: visaAccount,
        accountFee: undefined,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      await waitFor(() => {
        const tryAgainButton = document.body.querySelector(
          "vega-button[label='Try again']"
        );
        expect(tryAgainButton).not.toBeNull();
      });
    });
  });

  // ---------------------------------------------------------------------------
  describe("Error Prop", () => {
    it("displays the error message passed via the error prop", async () => {
      await renderComponent({
        error: "Payment method is required.",
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      const errorText = screen.getAllByShadowText(
        /Payment method is required/i
      );
      expect(errorText.length).toBeGreaterThan(0);
    });

    it("does not render an error card when error prop is undefined", async () => {
      await renderComponent({
        error: undefined,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        isSelectionRequired: true,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      expect(() =>
        screen.getByShadowText(/Payment method is required/i)
      ).toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  describe("Selection Required", () => {
    it("marks the selection tile group as required when isSelectionRequired is true", async () => {
      await renderComponent({
        isSelectionRequired: true,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      const tileGroup = document.body.querySelector(
        "vega-selection-tile-group#paymentAccountType"
      ) as Element & { required?: boolean };
      expect(tileGroup).not.toBeNull();
      // Vega web components reflect boolean props as DOM properties
      expect(tileGroup?.required).toBeTruthy();
    });

    it("does not mark the selection tile group as required when isSelectionRequired is false", async () => {
      await renderComponent({
        isSelectionRequired: false,
        configurations: defaultMerchantConfig,
        paymentAmount: 100,
        paymentAccounts: [visaAccount, achAccount],
        merchant: "test-merchant",
        isFeeLoading: false,
        setSelectedAccount: vi.fn(),
        setAccountFee: vi.fn(),
        setAccountFinalFee: vi.fn(),
        setFeeIsLoading: vi.fn(),
      });

      const tileGroup = document.body.querySelector(
        "vega-selection-tile-group#paymentAccountType"
      ) as Element & { required?: boolean };
      expect(tileGroup).not.toBeNull();
      // Vega web components reflect boolean props as DOM properties
      expect(tileGroup?.required).toBeFalsy();
    });
  });
});
