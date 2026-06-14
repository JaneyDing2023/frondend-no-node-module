import FutureDatedTransactionChip from "@/components/Transaction/FutureDated/Search/FutureDatedTransactionChip";
import { IFutureDatedTransactionSearchDetail } from "@/types/FutureDatedTransaction.types";
import { Application } from "@/types/enums/Application";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

describe("FutureDatedTransactionChip", () => {
  const baseTransaction: IFutureDatedTransactionSearchDetail = {
    application: Application.WebCart,
    futureDatedTransactionId: 123,
    transactionDateUtc: "2025-07-15T10:30:00Z",
    amount: 100.0,
    feeAmount: 2.5,
    firstName: "John",
    middleName: "M",
    lastName: "Doe",
    isSuccessful: false,
    attempts: 0,
    isCancelled: false,
    transactionType: "Payment",
    billCount: 1,
  };

  describe("Deleted state", () => {
    it("renders 'Deleted' text when transaction is cancelled", async () => {
      const cancelledTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: true,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={cancelledTransaction.isCancelled}
          isSuccessful={cancelledTransaction.isSuccessful}
          attempts={cancelledTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Deleted")).toBeDefined();
    });

    it("renders with correct styling for cancelled state", async () => {
      const cancelledTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: true,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={cancelledTransaction.isCancelled}
          isSuccessful={cancelledTransaction.isSuccessful}
          attempts={cancelledTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      const chip = result.container.querySelector("vega-chip");
      expect(chip).toHaveAttribute("bg-color", "bg-status-info");
      expect(chip).toHaveAttribute("text-color", "text-secondary");
      expect(chip).toHaveAttribute("size", "small");
    });

    it("prioritizes cancelled state over successful state", async () => {
      const cancelledSuccessfulTransaction: IFutureDatedTransactionSearchDetail =
        {
          ...baseTransaction,
          isCancelled: true,
          isSuccessful: true,
          attempts: 1,
        };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={cancelledSuccessfulTransaction.isCancelled}
          isSuccessful={cancelledSuccessfulTransaction.isSuccessful}
          attempts={cancelledSuccessfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Deleted")).toBeDefined();
    });
  });

  describe("Successful state", () => {
    it("renders 'Successful' text when transaction is successful", async () => {
      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });

    it("renders with correct styling for successful state", async () => {
      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      const chip = result.container.querySelector("vega-chip");
      expect(chip).toHaveAttribute("bg-color", "bg-accent1-secondary");
      expect(chip).toHaveAttribute("text-color", "text-secondary");
      expect(chip).toHaveAttribute("size", "small");
    });

    it("handles successful state with zero attempts", async () => {
      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: true,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });

    it("handles successful state with multiple attempts", async () => {
      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: true,
        attempts: 5,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });
  });

  describe("Failed state", () => {
    it("handles transaction with failed attempts (not successful, attempts equals 3)", async () => {
      const failedTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: false,
        attempts: 3,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={failedTransaction.isCancelled}
          isSuccessful={failedTransaction.isSuccessful}
          attempts={failedTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Failed")).toBeDefined();
    });
  });

  describe("Pending state", () => {
    it("renders 'Pending' text when transaction is not successful and has zero attempts", async () => {
      const pendingTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={pendingTransaction.isCancelled}
          isSuccessful={pendingTransaction.isSuccessful}
          attempts={pendingTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Pending")).toBeDefined();
    });

    it("renders with correct styling for pending state", async () => {
      const pendingTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={pendingTransaction.isCancelled}
          isSuccessful={pendingTransaction.isSuccessful}
          attempts={pendingTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      const chip = result.container.querySelector("vega-chip");
      expect(chip).toHaveAttribute("bg-color", "bg-accent3-secondary");
      expect(chip).toHaveAttribute("text-color", "text-secondary");
      expect(chip).toHaveAttribute("size", "small");
    });
  });

  describe("Edge cases and undefined states", () => {
    it("handles transaction with negative attempts", async () => {
      const negativeAttemptsTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: false,
        attempts: -1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={negativeAttemptsTransaction.isCancelled}
          isSuccessful={negativeAttemptsTransaction.isSuccessful}
          attempts={negativeAttemptsTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Pending")).toBeDefined();
    });

    it("handles different application types", async () => {
      const webCartPlusTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        application: Application.WebCartPlus,
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={webCartPlusTransaction.isCancelled}
          isSuccessful={webCartPlusTransaction.isSuccessful}
          attempts={webCartPlusTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });

    it("handles different transaction types", async () => {
      const refundTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        transactionType: "Refund",
        isCancelled: true,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={refundTransaction.isCancelled}
          isSuccessful={refundTransaction.isSuccessful}
          attempts={refundTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Deleted")).toBeDefined();
    });

    it("handles zero amounts", async () => {
      const zeroAmountTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        amount: 0,
        feeAmount: 0,
        isCancelled: false,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={zeroAmountTransaction.isCancelled}
          isSuccessful={zeroAmountTransaction.isSuccessful}
          attempts={zeroAmountTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Pending")).toBeDefined();
    });

    it("handles high bill counts", async () => {
      const highBillCountTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        billCount: 100,
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={highBillCountTransaction.isCancelled}
          isSuccessful={highBillCountTransaction.isSuccessful}
          attempts={highBillCountTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });
  });
  describe("State transitions", () => {
    it("properly updates when transaction state changes from pending to successful", async () => {
      const pendingTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: false,
        attempts: 0,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={pendingTransaction.isCancelled}
          isSuccessful={pendingTransaction.isSuccessful}
          attempts={pendingTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Pending")).toBeDefined();

      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...pendingTransaction,
        isSuccessful: true,
        attempts: 1,
      };

      result.rerender(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();
    });

    it("properly updates when transaction state changes from successful to cancelled", async () => {
      const successfulTransaction: IFutureDatedTransactionSearchDetail = {
        ...baseTransaction,
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      };

      const result = render(
        <FutureDatedTransactionChip
          isCancelled={successfulTransaction.isCancelled}
          isSuccessful={successfulTransaction.isSuccessful}
          attempts={successfulTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Successful")).toBeDefined();

      const cancelledTransaction: IFutureDatedTransactionSearchDetail = {
        ...successfulTransaction,
        isCancelled: true,
      };

      result.rerender(
        <FutureDatedTransactionChip
          isCancelled={cancelledTransaction.isCancelled}
          isSuccessful={cancelledTransaction.isSuccessful}
          attempts={cancelledTransaction.attempts}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Deleted")).toBeDefined();
    });
  });
});
