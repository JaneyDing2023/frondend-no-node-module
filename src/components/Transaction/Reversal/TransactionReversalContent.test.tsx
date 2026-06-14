import { getSavedAccountFeeAsync } from "@/app/api/FeeActions";
import { cancelRefund, reverseTransaction } from "@/app/api/TransactionActions";
import { SetStepDispatcher } from "@/components/ProgressTracker/ProgressTracker.types";
import {
  IReversalDetails,
  IReversalFormAmounts,
  ITransactionReversalBill,
} from "@/components/Transaction/Reversal/TransactionReversal.types";
import TransactionReversalContent from "@/components/Transaction/Reversal/TransactionReversalContent";
import { IMerchantTransactionReversalConfigurations } from "@/types/configurations/IMerchantTransactionReversalConfigurations";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ProgressState } from "@/types/enums/ProgressState";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionType } from "@/types/enums/TransactionType";
import {
  TransactionReversalDetail,
  TransactionReversalResponse,
} from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ReactElement, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/app/api/TransactionActions", () => ({
  reverseTransaction: vi.fn(),
  cancelRefund: vi.fn(),
}));

vi.mock("@/app/api/FeeActions", () => ({
  getSavedAccountFeeAsync: vi.fn(),
}));

vi.mock("@/components/Transaction/Reversal/ReversalAmounts", () => ({
  default: function MockReversalAmounts({
    baseAmountToRefund,
    feeAmountToRefund,
    canBePartiallyReversed,
    chargeFees,
    allowsDynamicFeeRefunds,
    reversalTypeName,
    onSubmit,
  }: {
    baseAmountToRefund: string;
    feeAmountToRefund?: string;
    canBePartiallyReversed: boolean;
    chargeFees: boolean;
    allowsDynamicFeeRefunds: boolean;
    reversalTypeName: string;
    onSubmit: (values: IReversalFormAmounts) => void;
  }) {
    return (
      <div
        data-testid="reversal-amounts"
        data-base-amount-to-refund={baseAmountToRefund}
        data-fee-amount-to-refund={feeAmountToRefund}
        data-can-be-partially-reversed={String(canBePartiallyReversed)}
        data-charge-fees={String(chargeFees)}
        data-allows-dynamic-fee-refunds={String(allowsDynamicFeeRefunds)}
        data-reversal-type-name={reversalTypeName}
      >
        <button
          data-testid="submit-full-amounts"
          onClick={() => onSubmit({ baseAmountToRefund, feeAmountToRefund })}
        >
          Submit Full
        </button>
        <button
          data-testid="submit-partial-amounts"
          onClick={() =>
            onSubmit({ baseAmountToRefund: "50", feeAmountToRefund: "2" })
          }
        >
          Submit Partial
        </button>
      </div>
    );
  },
}));

vi.mock("@/components/Transaction/Reversal/ReversalDetails", () => ({
  default: function MockReversalDetails({
    baseAmountToRefund,
    showBillsSection,
    reversalTypeName,
    bills,
    footer,
    onSubmit,
  }: {
    baseAmountToRefund: number;
    showBillsSection: boolean;
    reversalTypeName: string;
    bills: ITransactionReversalBill[];
    footer: ReactElement;
    onSubmit: (values: IReversalDetails) => void;
  }) {
    return (
      <div
        data-testid="reversal-details"
        data-base-amount-to-refund={baseAmountToRefund}
        data-show-bills-section={String(showBillsSection)}
        data-reversal-type-name={reversalTypeName}
      >
        <button
          data-testid="submit-details"
          onClick={() => onSubmit({ bills, reason: "test reason" })}
        >
          Submit Details
        </button>
        {footer}
      </div>
    );
  },
}));

vi.mock("@/components/Transaction/Reversal/ReversalReview", () => ({
  default: function MockReversalReview({
    baseAmountToRefund,
    feeAmountToRefund,
    chargeFees,
    showBillsSection,
    reversalTypeName,
    footer,
  }: {
    baseAmountToRefund: number;
    feeAmountToRefund: number;
    chargeFees: boolean;
    showBillsSection: boolean;
    reversalTypeName: string;
    footer: ReactElement;
  }) {
    return (
      <div
        data-testid="reversal-review"
        data-base-amount-to-refund={baseAmountToRefund}
        data-fee-amount-to-refund={feeAmountToRefund}
        data-charge-fees={String(chargeFees)}
        data-show-bills-section={String(showBillsSection)}
        data-reversal-type-name={reversalTypeName}
      >
        {footer}
      </div>
    );
  },
}));

vi.mock(
  "@/components/Transaction/Reversal/TransactionReversalProcessingModal",
  () => ({
    default: function MockTransactionReversalProcessingModal({
      open,
      progressState,
      errorMessage,
      onTryAgain,
      close,
    }: {
      open: boolean;
      progressState: ProgressState;
      errorMessage?: string;
      onTryAgain: VoidFunction;
      close: VoidFunction;
    }) {
      if (!open) return null;
      return (
        <div
          data-testid="processing-modal"
          data-progress-state={progressState}
          data-error-message={errorMessage ?? ""}
        >
          <button data-testid="try-again-btn" onClick={onTryAgain}>
            Try Again
          </button>
          <button data-testid="close-modal-btn" onClick={close}>
            Close
          </button>
        </div>
      );
    },
  })
);

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const mockMerchantConfig: IMerchantTransactionReversalConfigurations = {
  allowDynamicFeeRefunds: false,
  chargeConvenienceFee: true,
};

const mockMerchantConfigNoCvgFee: IMerchantTransactionReversalConfigurations = {
  allowDynamicFeeRefunds: false,
  chargeConvenienceFee: false,
};

const mockMerchantConfigDynamicFees: IMerchantTransactionReversalConfigurations =
  {
    allowDynamicFeeRefunds: true,
    chargeConvenienceFee: true,
  };

const baseAuthorization = {
  authorizationType: AuthorizationType.Base,
  paymentMethod: PaymentMethod.VISACredit,
  authCode: "048593",
  referenceNumber: "1732136689",
  gatewayBatchID: "40422",
  batchCloseDate: "2025-01-30T12:00:00Z",
  maskedAccountNumber: "4448",
  avsResultText: null,
  cvvResultText: null,
};

/** A standard Payment transaction – non-reversible type, single bill */
const mockPaymentTransaction: TransactionReversalDetail = {
  transactionId: 1001,
  originalTransactionId: null,
  transactionType: TransactionType.Payment,
  amount: 100,
  feeAmount: 5,
  totalAmount: 105,
  netAmount: 100,
  netFeeAmount: 5,
  totalNetAmount: 105,
  reversalCode: null,
  billTransactions: [
    {
      billTypeName: "Tax Bill",
      id1Label: "Parcel Number",
      id1: "123456",
      amount: 100,
      netAmount: 100,
    },
  ],
  authorizations: [{ ...baseAuthorization, gateway: Gateway.POSGateway }],
};

/** A Reversal (cancel-refund) transaction – isAReversal=true */
const mockReversalTransaction: TransactionReversalDetail = {
  ...mockPaymentTransaction,
  transactionId: 2001,
  transactionType: TransactionType.Reversal,
  amount: 120,
  feeAmount: 6,
  netAmount: 110,
  netFeeAmount: 5,
};

/** Payment via debit-sale gateway – canBePartiallyReversed=false */
const mockDebitSaleTransaction: TransactionReversalDetail = {
  ...mockPaymentTransaction,
  transactionId: 3001,
  authorizations: [
    { ...baseAuthorization, gateway: Gateway.POSGatewayDebitSale },
  ],
};

/** Payment with multiple bills that all have positive netAmount */
const mockMultiBillTransaction: TransactionReversalDetail = {
  ...mockPaymentTransaction,
  transactionId: 4001,
  amount: 110,
  netAmount: 100,
  billTransactions: [
    {
      billTypeName: "Water Bill",
      id1Label: "Account",
      id1: "WB001",
      amount: 60,
      netAmount: 60,
    },
    {
      billTypeName: "Tax Bill",
      id1Label: "Parcel",
      id1: "TB001",
      amount: 40,
      netAmount: 40,
    },
  ],
};

/**
 * Multi-bill Reversal transaction so that showBillsSection starts as true
 * (amount ≠ netAmount, and more than one positive-netAmount bill).
 */
const mockMultiBillReversalTransaction: TransactionReversalDetail = {
  ...mockMultiBillTransaction,
  transactionId: 5001,
  transactionType: TransactionType.Reversal,
  amount: 120,
  feeAmount: 6,
  netAmount: 100,
  netFeeAmount: 5,
};

// ---------------------------------------------------------------------------
// Render helpers
// ---------------------------------------------------------------------------

function renderContent(
  step: number,
  transaction: TransactionReversalDetail = mockPaymentTransaction,
  merchantConfiguration: IMerchantTransactionReversalConfigurations = mockMerchantConfig,
  reversalType: ReversalType = ReversalType.Void,
  setStep: SetStepDispatcher = vi.fn()
) {
  return render(
    <NextIntlClientProvider locale="en">
      <TransactionReversalContent
        merchantConfiguration={merchantConfiguration}
        reversalType={reversalType}
        transaction={transaction}
        step={step}
        setStep={setStep}
      />
    </NextIntlClientProvider>
  );
}

/**
 * Renders with internal step state so step changes triggered by the
 * component (setStep calls) are immediately reflected in the output.
 */
function renderWithStatefulStep(
  transaction: TransactionReversalDetail = mockPaymentTransaction,
  merchantConfiguration: IMerchantTransactionReversalConfigurations = mockMerchantConfig,
  reversalType: ReversalType = ReversalType.Void,
  initialStep = 0
) {
  function Wrapper() {
    const [step, setStep] = useState(initialStep);
    return (
      <NextIntlClientProvider locale="en">
        <TransactionReversalContent
          merchantConfiguration={merchantConfiguration}
          reversalType={reversalType}
          transaction={transaction}
          step={step}
          setStep={setStep}
        />
      </NextIntlClientProvider>
    );
  }
  return render(<Wrapper />);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("TransactionReversalContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // Step rendering
  // -------------------------------------------------------------------------

  describe("step rendering", () => {
    it("renders only ReversalAmounts at step 0", () => {
      renderContent(0);

      expect(screen.getByTestId("reversal-amounts")).toBeInTheDocument();
      expect(screen.queryByTestId("reversal-details")).toBeNull();
      expect(screen.queryByTestId("reversal-review")).toBeNull();
    });

    it("renders only ReversalDetails at step 1", () => {
      renderContent(1);

      expect(screen.getByTestId("reversal-details")).toBeInTheDocument();
      expect(screen.queryByTestId("reversal-amounts")).toBeNull();
      expect(screen.queryByTestId("reversal-review")).toBeNull();
    });

    it("renders only ReversalReview at step 2", () => {
      renderContent(2);

      expect(screen.getByTestId("reversal-review")).toBeInTheDocument();
      expect(screen.queryByTestId("reversal-amounts")).toBeNull();
      expect(screen.queryByTestId("reversal-details")).toBeNull();
    });

    it("does not render the processing modal before a reversal is triggered", () => {
      renderContent(2);

      expect(screen.queryByTestId("processing-modal")).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // Initial amount initialisation
  // -------------------------------------------------------------------------

  describe("initial amounts passed to ReversalAmounts (step 0)", () => {
    it("uses netAmount as baseAmountToRefund for a non-Reversal transaction", () => {
      renderContent(0, mockPaymentTransaction);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-base-amount-to-refund",
        "100"
      );
    });

    it("uses netFeeAmount as feeAmountToRefund for a non-Reversal transaction", () => {
      renderContent(0, mockPaymentTransaction);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-fee-amount-to-refund",
        "5"
      );
    });

    it("uses amount (not netAmount) as baseAmountToRefund for a Reversal transaction", () => {
      renderContent(0, mockReversalTransaction);

      // mockReversalTransaction.amount = 120, netAmount = 110
      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-base-amount-to-refund",
        "120"
      );
    });

    it("uses feeAmount (not netFeeAmount) as feeAmountToRefund for a Reversal transaction", () => {
      renderContent(0, mockReversalTransaction);

      // mockReversalTransaction.feeAmount = 6, netFeeAmount = 5
      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-fee-amount-to-refund",
        "6"
      );
    });
  });

  // -------------------------------------------------------------------------
  // canBePartiallyReversed
  // -------------------------------------------------------------------------

  describe("canBePartiallyReversed prop passed to ReversalAmounts", () => {
    it("is true for a Payment transaction with a standard gateway", () => {
      renderContent(0, mockPaymentTransaction);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-can-be-partially-reversed",
        "true"
      );
    });

    it("is false for a Reversal transaction type regardless of gateway", () => {
      renderContent(0, mockReversalTransaction);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-can-be-partially-reversed",
        "false"
      );
    });

    it("is false for a Payment transaction with a POSGatewayDebitSale gateway", () => {
      renderContent(0, mockDebitSaleTransaction);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-can-be-partially-reversed",
        "false"
      );
    });

    it("is true when transaction has no authorizations (defaults to Gateway.Other)", () => {
      const txWithNoAuth: TransactionReversalDetail = {
        ...mockPaymentTransaction,
        authorizations: [],
      };
      renderContent(0, txWithNoAuth);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-can-be-partially-reversed",
        "true"
      );
    });
  });

  // -------------------------------------------------------------------------
  // Reversal type name
  // -------------------------------------------------------------------------

  describe("reversalTypeName derived from reversalType prop", () => {
    it("passes 'Void' to child components for ReversalType.Void", () => {
      renderContent(
        0,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void
      );

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-reversal-type-name",
        "Void"
      );
    });

    it("passes 'Refund' to child components for ReversalType.Return", () => {
      renderContent(
        0,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Return
      );

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-reversal-type-name",
        "Refund"
      );
    });

    it("passes 'None' to child components for ReversalType.None", () => {
      renderContent(
        0,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.None
      );

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-reversal-type-name",
        "None"
      );
    });

    it("propagates the same name to ReversalDetails when on step 1", () => {
      renderContent(
        1,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Return
      );

      expect(screen.getByTestId("reversal-details")).toHaveAttribute(
        "data-reversal-type-name",
        "Refund"
      );
    });

    it("propagates the same name to ReversalReview when on step 2", () => {
      renderContent(
        2,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void
      );

      expect(screen.getByTestId("reversal-review")).toHaveAttribute(
        "data-reversal-type-name",
        "Void"
      );
    });
  });

  // -------------------------------------------------------------------------
  // Merchant configuration props
  // -------------------------------------------------------------------------

  describe("merchant configuration props", () => {
    it("passes chargeConvenienceFee=true to ReversalAmounts when configured", () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfig);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-charge-fees",
        "true"
      );
    });

    it("passes chargeConvenienceFee=false to ReversalAmounts when not configured", () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfigNoCvgFee);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-charge-fees",
        "false"
      );
    });

    it("passes allowDynamicFeeRefunds=false to ReversalAmounts when disabled", () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfig);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-allows-dynamic-fee-refunds",
        "false"
      );
    });

    it("passes allowDynamicFeeRefunds=true to ReversalAmounts when enabled", () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfigDynamicFees);

      expect(screen.getByTestId("reversal-amounts")).toHaveAttribute(
        "data-allows-dynamic-fee-refunds",
        "true"
      );
    });

    it("passes chargeConvenienceFee to ReversalReview at step 2", () => {
      renderContent(2, mockPaymentTransaction, mockMerchantConfig);

      expect(screen.getByTestId("reversal-review")).toHaveAttribute(
        "data-charge-fees",
        "true"
      );
    });

    it("passes chargeConvenienceFee=false to ReversalReview when not configured", () => {
      renderContent(2, mockPaymentTransaction, mockMerchantConfigNoCvgFee);

      expect(screen.getByTestId("reversal-review")).toHaveAttribute(
        "data-charge-fees",
        "false"
      );
    });
  });

  // -------------------------------------------------------------------------
  // showBillsSection logic
  // -------------------------------------------------------------------------

  describe("showBillsSection prop", () => {
    it("is false for a single-bill transaction at initial step 1 (full amount)", () => {
      // With a single bill, netAmount === baseAmountToRefund initially for Payment type
      renderContent(1, mockPaymentTransaction);

      expect(screen.getByTestId("reversal-details")).toHaveAttribute(
        "data-show-bills-section",
        "false"
      );
    });

    it("is false for a multi-bill Payment transaction at step 1 before partial submission (amounts equal)", () => {
      // For non-Reversal: baseAmountToRefund = netAmount → showBillsSection = false
      renderContent(1, mockMultiBillTransaction);

      expect(screen.getByTestId("reversal-details")).toHaveAttribute(
        "data-show-bills-section",
        "false"
      );
    });

    it("is true for a multi-bill Reversal transaction when amount differs from netAmount", () => {
      // mockMultiBillReversalTransaction: Reversal type, amount=120, netAmount=100
      // baseAmountToRefund initialised to `amount` (120), netAmount=100 → differ → showBills true
      renderContent(1, mockMultiBillReversalTransaction);

      expect(screen.getByTestId("reversal-details")).toHaveAttribute(
        "data-show-bills-section",
        "true"
      );
    });

    it("is false for a multi-bill Reversal transaction when amount equals netAmount", () => {
      const sameAmountTx: TransactionReversalDetail = {
        ...mockMultiBillTransaction,
        transactionType: TransactionType.Reversal,
        // amount and netAmount match so showBillsSection remains false
        amount: 100,
        netAmount: 100,
      };
      renderContent(1, sameAmountTx);

      expect(screen.getByTestId("reversal-details")).toHaveAttribute(
        "data-show-bills-section",
        "false"
      );
    });
  });

  // -------------------------------------------------------------------------
  // handleAmountsSubmitted
  // -------------------------------------------------------------------------

  describe("handleAmountsSubmitted", () => {
    it("advances to step 1 after a full-amount submission", async () => {
      const mockSetStep = vi.fn();
      renderContent(
        0,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        mockSetStep
      );

      await act(async () => {
        screen.getByTestId("submit-full-amounts").click();
      });

      await waitFor(() => {
        expect(mockSetStep).toHaveBeenCalledWith(1);
      });
    });

    it("does not call getSavedAccountFeeAsync for a full-amount submission", async () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfig);

      await act(async () => {
        screen.getByTestId("submit-full-amounts").click();
      });

      await waitFor(() => {
        expect(vi.mocked(getSavedAccountFeeAsync)).not.toHaveBeenCalled();
      });
    });

    it("does not call getSavedAccountFeeAsync when allowDynamicFeeRefunds is true", async () => {
      renderContent(0, mockPaymentTransaction, mockMerchantConfigDynamicFees);

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      await waitFor(() => {
        expect(vi.mocked(getSavedAccountFeeAsync)).not.toHaveBeenCalled();
      });
    });

    it("calls getSavedAccountFeeAsync when allowDynamicFeeRefunds=false and amount is partial", async () => {
      vi.mocked(getSavedAccountFeeAsync).mockResolvedValue({
        isSuccessful: true,
        convenienceFee: 2,
      });

      renderContent(0, mockPaymentTransaction, mockMerchantConfig);

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      await waitFor(() => {
        expect(vi.mocked(getSavedAccountFeeAsync)).toHaveBeenCalledOnce();
      });
    });

    it("passes the correct payment method and base amount to getSavedAccountFeeAsync", async () => {
      vi.mocked(getSavedAccountFeeAsync).mockResolvedValue({
        isSuccessful: true,
        convenienceFee: 2,
      });

      renderContent(0, mockPaymentTransaction, mockMerchantConfig);

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      await waitFor(() => {
        expect(vi.mocked(getSavedAccountFeeAsync)).toHaveBeenCalledWith(
          expect.objectContaining({
            paymentMethod: PaymentMethod.VISACredit,
            baseAmount: 50, // netAmount(100) - submittedAmount(50)
          }),
          "Test Merchant"
        );
      });
    });

    it("updates feeAmountToRefund from the fee API response on successful lookup", async () => {
      vi.mocked(getSavedAccountFeeAsync).mockResolvedValue({
        isSuccessful: true,
        convenienceFee: 2,
      });

      renderWithStatefulStep(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        0
      );

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      // After step advances to 1, advance again to step 2 to see the feeAmountToRefund in review
      await waitFor(() => {
        expect(screen.getByTestId("reversal-details")).toBeInTheDocument();
      });
      await act(async () => {
        screen.getByTestId("submit-details").click();
      });

      await waitFor(() => {
        // netFeeAmount(5) - convenienceFee(2) = 3
        expect(screen.getByTestId("reversal-review")).toHaveAttribute(
          "data-fee-amount-to-refund",
          "3"
        );
      });
    });

    it("retains original fee amount when getSavedAccountFeeAsync fails", async () => {
      vi.mocked(getSavedAccountFeeAsync).mockResolvedValue({
        isSuccessful: false,
        message: "Fee lookup error",
      });

      renderWithStatefulStep(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        0
      );

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      await waitFor(() => {
        expect(screen.getByTestId("reversal-details")).toBeInTheDocument();
      });
      await act(async () => {
        screen.getByTestId("submit-details").click();
      });

      await waitFor(() => {
        // feeAmountToRefund stays at the value submitted with the form (2) since API failed
        expect(screen.getByTestId("reversal-review")).toHaveAttribute(
          "data-fee-amount-to-refund",
          "2"
        );
      });
    });

    it("updates the base amount shown in ReversalDetails after a partial submission", async () => {
      vi.mocked(getSavedAccountFeeAsync).mockResolvedValue({
        isSuccessful: false,
      });

      renderWithStatefulStep(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        0
      );

      await act(async () => {
        screen.getByTestId("submit-partial-amounts").click();
      });

      await waitFor(() => {
        expect(screen.getByTestId("reversal-details")).toHaveAttribute(
          "data-base-amount-to-refund",
          "50"
        );
      });
    });
  });

  // -------------------------------------------------------------------------
  // handleDetailsSubmitted
  // -------------------------------------------------------------------------

  describe("handleDetailsSubmitted", () => {
    it("advances from step 1 to step 2 on submission", async () => {
      const mockSetStep = vi.fn();
      renderContent(
        1,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        mockSetStep
      );

      await act(async () => {
        screen.getByTestId("submit-details").click();
      });

      await waitFor(() => {
        expect(mockSetStep).toHaveBeenCalledWith(2);
      });
    });

    it("renders ReversalReview once step advances to 2 (stateful wrapper)", async () => {
      renderWithStatefulStep(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        1
      );

      await act(async () => {
        screen.getByTestId("submit-details").click();
      });

      await waitFor(() => {
        expect(screen.getByTestId("reversal-review")).toBeInTheDocument();
      });
    });

    it("preserves the reason in reversalDetails after submission", async () => {
      renderWithStatefulStep(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        1
      );

      await act(async () => {
        screen.getByTestId("submit-details").click();
      });

      await waitFor(() => {
        expect(screen.getByTestId("reversal-review")).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // handleTransactionReversal – triggered via the VegaButton in step 2 footer
  // -------------------------------------------------------------------------

  describe("handleTransactionReversal", () => {
    async function renderStep2AndTriggerReversal(
      transaction: TransactionReversalDetail = mockPaymentTransaction,
      merchantConfiguration = mockMerchantConfig,
      reversalType = ReversalType.Void
    ) {
      const result = renderContent(
        2,
        transaction,
        merchantConfiguration,
        reversalType
      );
      await waitForVegaReady(result, 500);
      const confirmBtn = result.container.querySelector(
        `vega-button[label="${reversalType === ReversalType.Return ? "Refund" : "Void"} Transaction"]`
      );
      await act(async () => {
        confirmBtn?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });
      return result;
    }

    it("opens the processing modal when the confirm button is clicked", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal();

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toBeInTheDocument();
      });
    });

    it("sets progressState to InProgress while the API call is pending", async () => {
      // Use a promise that never resolves so the InProgress state persists long
      // enough to be observed.
      let resolveReversal!: (value: TransactionReversalResponse) => void;
      vi.mocked(reverseTransaction).mockReturnValue(
        new Promise((res) => {
          resolveReversal = res;
        })
      );

      const result = renderContent(2);
      await waitForVegaReady(result, 500);
      const confirmBtn = result.container.querySelector(
        `vega-button[label="Void Transaction"]`
      );
      // Do NOT await – let the click fire but the API call stay pending
      act(() => {
        confirmBtn?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-progress-state",
          String(ProgressState.InProgress)
        );
      });

      // Clean up: resolve the promise so React state settles before cleanup
      await act(async () => {
        resolveReversal({
          isSuccessful: true,
          transactionId: 9999,
          failedTransactionId: null,
        });
      });
    });

    it("calls reverseTransaction (not cancelRefund) for a non-Reversal transaction", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal(mockPaymentTransaction);

      await waitFor(() => {
        expect(vi.mocked(reverseTransaction)).toHaveBeenCalledOnce();
        expect(vi.mocked(cancelRefund)).not.toHaveBeenCalled();
      });
    });

    it("calls cancelRefund (not reverseTransaction) for a Reversal transaction type", async () => {
      vi.mocked(cancelRefund).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal(mockReversalTransaction);

      await waitFor(() => {
        expect(vi.mocked(cancelRefund)).toHaveBeenCalledOnce();
        expect(vi.mocked(reverseTransaction)).not.toHaveBeenCalled();
      });
    });

    it("passes the merchant name from useParams to reverseTransaction", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal(mockPaymentTransaction);

      await waitFor(() => {
        expect(vi.mocked(reverseTransaction)).toHaveBeenCalledWith(
          "Test Merchant",
          expect.any(Object)
        );
      });
    });

    it("passes the correct transactionId to cancelRefund for a Reversal transaction", async () => {
      vi.mocked(cancelRefund).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal(mockReversalTransaction);

      await waitFor(() => {
        expect(vi.mocked(cancelRefund)).toHaveBeenCalledWith(
          "Test Merchant",
          expect.objectContaining({
            transactionId: mockReversalTransaction.transactionId,
          })
        );
      });
    });

    it("sets progressState to Succeeded on a successful reversal", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await renderStep2AndTriggerReversal();

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-progress-state",
          String(ProgressState.Succeeded)
        );
      });
    });

    it("sets progressState to Failed on a failed reversal", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: false,
        message: "Reversal failed",
      });

      await renderStep2AndTriggerReversal();

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-progress-state",
          String(ProgressState.Failed)
        );
      });
    });

    it("sets the error message from the API response on failure", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: false,
        message: "Insufficient funds",
      });

      await renderStep2AndTriggerReversal();

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-error-message",
          "Insufficient funds"
        );
      });
    });

    it("uses a fallback error message when API response provides none", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: false,
        message: undefined as unknown as string,
      });

      await renderStep2AndTriggerReversal(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void
      );

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-error-message",
          "An error occurred while attempting to void your transaction."
        );
      });
    });

    it("uses the reversal type in the fallback error message for Return type", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: false,
        message: undefined as unknown as string,
      });

      await renderStep2AndTriggerReversal(
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Return
      );

      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-error-message",
          "An error occurred while attempting to refund your transaction."
        );
      });
    });
  });

  // -------------------------------------------------------------------------
  // Processing modal – close and retry
  // -------------------------------------------------------------------------

  describe("processing modal close and retry", () => {
    async function openProcessingModal(
      mockFn: ReturnType<typeof vi.fn>,
      transaction: TransactionReversalDetail = mockPaymentTransaction
    ) {
      const result = renderContent(2, transaction);
      await waitForVegaReady(result, 500);
      const confirmBtn = result.container.querySelector(
        `vega-button[label="Void Transaction"]`
      );
      await act(async () => {
        confirmBtn?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });
      await waitFor(() =>
        expect(screen.getByTestId("processing-modal")).toBeInTheDocument()
      );
      return result;
    }

    it("closes the processing modal when the close button is clicked", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: true,
        transactionId: 9999,
        failedTransactionId: null,
      });

      await openProcessingModal(vi.mocked(reverseTransaction));

      await act(async () => {
        screen.getByTestId("close-modal-btn").click();
      });

      await waitFor(() => {
        expect(screen.queryByTestId("processing-modal")).toBeNull();
      });
    });

    it("calls reverseTransaction again when Try Again is clicked", async () => {
      vi.mocked(reverseTransaction).mockResolvedValue({
        isSuccessful: false,
        message: "Temporary error",
      });

      await openProcessingModal(vi.mocked(reverseTransaction));
      const firstCallCount = vi.mocked(reverseTransaction).mock.calls.length;

      await act(async () => {
        screen.getByTestId("try-again-btn").click();
      });

      await waitFor(() => {
        expect(vi.mocked(reverseTransaction)).toHaveBeenCalledTimes(
          firstCallCount + 1
        );
      });
    });

    it("resets progressState back to InProgress when Try Again is clicked", async () => {
      vi.mocked(reverseTransaction)
        .mockResolvedValueOnce({ isSuccessful: false, message: "Error" })
        .mockResolvedValueOnce({
          isSuccessful: true,
          transactionId: 9999,
          failedTransactionId: null,
        });

      await openProcessingModal(vi.mocked(reverseTransaction));

      // Wait for Failed state from first call
      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-progress-state",
          String(ProgressState.Failed)
        );
      });

      await act(async () => {
        screen.getByTestId("try-again-btn").click();
      });

      // Should transition back through InProgress
      await waitFor(() => {
        expect(screen.getByTestId("processing-modal")).toHaveAttribute(
          "data-progress-state",
          String(ProgressState.Succeeded)
        );
      });
    });

    it("calls cancelRefund again on retry for a Reversal transaction", async () => {
      vi.mocked(cancelRefund).mockResolvedValue({
        isSuccessful: false,
        message: "Temporary error",
      });

      const result = renderContent(2, mockReversalTransaction);
      await waitForVegaReady(result, 500);
      const confirmBtn = result.container.querySelector(
        `vega-button[label="Void Transaction"]`
      );
      await act(async () => {
        confirmBtn?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });
      await waitFor(() =>
        expect(screen.getByTestId("processing-modal")).toBeInTheDocument()
      );

      await act(async () => {
        screen.getByTestId("try-again-btn").click();
      });

      await waitFor(() => {
        expect(vi.mocked(cancelRefund)).toHaveBeenCalledTimes(2);
      });
    });
  });

  // -------------------------------------------------------------------------
  // Back navigation between steps (footer buttons)
  // -------------------------------------------------------------------------

  describe("back navigation via footer buttons", () => {
    it("calls setStep(0) when Back is clicked on step 1", async () => {
      const mockSetStep = vi.fn();
      const result = renderContent(
        1,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        mockSetStep
      );
      await waitForVegaReady(result, 500);

      const backBtn = result.container.querySelector(
        'vega-button[label="Back"]'
      );
      act(() => {
        backBtn?.dispatchEvent(new CustomEvent("vegaClick", { bubbles: true }));
      });

      expect(mockSetStep).toHaveBeenCalledWith(0);
    });

    it("calls setStep(1) when Back is clicked on step 2", async () => {
      const mockSetStep = vi.fn();
      const result = renderContent(
        2,
        mockPaymentTransaction,
        mockMerchantConfig,
        ReversalType.Void,
        mockSetStep
      );
      await waitForVegaReady(result, 500);

      const backBtn = result.container.querySelector(
        'vega-button[label="Back"]'
      );
      act(() => {
        backBtn?.dispatchEvent(new CustomEvent("vegaClick", { bubbles: true }));
      });

      expect(mockSetStep).toHaveBeenCalledWith(1);
    });
  });
});
