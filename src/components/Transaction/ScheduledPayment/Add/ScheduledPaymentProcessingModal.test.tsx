import ScheduledPaymentProcessingModal from "@/components/Transaction/ScheduledPayment/Add/ScheduledPaymentProcessingModal";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { ProgressState } from "@/types/enums/ProgressState";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/api/FormActions", () => ({
  getPaymentPlanContract: vi.fn().mockResolvedValue({
    isSuccessful: true,
    fileContent: "mock-contract-content",
  }),
}));

vi.mock(
  "@/components/Transaction/ScheduledPayment/AuthorizationContract/AuthorizationContractContent",
  () => ({
    default: function MockAuthorizationContractContent() {
      return <div data-testid="mock-authorization-contract-content" />;
    },
  })
);

vi.mock("@/hooks/useFile", () => ({
  useFile: vi.fn().mockReturnValue({
    isLoading: false,
    isSuccessful: false,
    fileContent: "",
  }),
  useSetFile: vi.fn().mockReturnValue(vi.fn()),
}));

const defaultProps = {
  open: true,
  progressState: ProgressState.InProgress,
  processingMessage: "Saving...",
  scheduledPaymentId: 42,
  showPrintContractButton: false,
  customerName: "John Doe",
  scheduledPaymentType: PaymentPlanType.PaymentPlan,
  recurringPaymentDisplayName: "Auto Pay",
  createOnly: false,
  close: vi.fn(),
  onTryAgain: vi.fn(),
};

const renderComponent = (props: Partial<typeof defaultProps> = {}) => {
  return render(
    <ScheduledPaymentProcessingModal {...defaultProps} {...props} />
  );
};

describe("ScheduledPaymentProcessingModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("InProgress state", () => {
    it("renders the processing modal header", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        "Scheduled Payment Processing"
      );
    });

    it("renders the processing sub-header", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        "View the status of your scheduled payment."
      );
    });

    it("renders the scheduling payment message", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Scheduling payment...");
    });

    it("renders the stay on screen message", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        "Please stay on this screen while your changes are being saved."
      );
    });

    it("does not render the success content", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent("Successful!");
    });

    it("does not render the failure content", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent(
        "Oops! We ran into a snag!"
      );
    });
  });

  describe("Succeeded state", () => {
    it("renders the success modal header", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Scheduled Payment Created");
    });

    it("renders the success sub-header", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        'To navigate to the Scheduled Payments search page click "Exit to Search Page".'
      );
    });

    it("renders the success message", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Successful!");
    });

    it("renders the success confirmation text", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        "Your scheduled payments have been setup successfully."
      );
    });

    it("renders the Close button", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      const closeButton = result.container.querySelector(
        "#scheduledpayment-create-success-close"
      );
      expect(closeButton).toBeInTheDocument();
    });

    it("renders the Exit to Search Page button", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      const exitButton = result.container.querySelector(
        "#scheduledpayment-create-success-return-to-transaction"
      );
      expect(exitButton).toBeInTheDocument();
    });

    it("does not render Print Authorization button when showPrintContractButton is false", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
        showPrintContractButton: false,
      });
      await waitForVegaReady(result, 500);

      const printButton = result.container.querySelector(
        "#scheduledpayment-create-success-print-contract"
      );
      expect(printButton).not.toBeInTheDocument();
    });

    it("renders Print Authorization button when showPrintContractButton is true", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
        showPrintContractButton: true,
      });
      await waitForVegaReady(result, 500);

      const printButton = result.container.querySelector(
        "#scheduledpayment-create-success-print-contract"
      );
      expect(printButton).toBeInTheDocument();
    });

    it("includes print contract hint in sub-header when showPrintContractButton is true", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
        showPrintContractButton: true,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        "To print the contract for signing, click"
      );
    });

    it("does not render the in-progress content", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent("Scheduling payment...");
    });

    it("does not render the failure content", async () => {
      const result = renderComponent({
        progressState: ProgressState.Succeeded,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent(
        "Oops! We ran into a snag!"
      );
    });
  });

  describe("Failed state", () => {
    it("renders the failure modal header", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Scheduled Payment Failed");
    });

    it("renders the failure sub-header", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        'Click "Try Again" to try saving your changes again.'
      );
    });

    it("renders the failure title", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Oops! We ran into a snag!");
    });

    it("renders the Cancel button", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      const cancelButton = result.container.querySelector(
        "#scheduledpayment-create-failed-cancel"
      );
      expect(cancelButton).toBeInTheDocument();
    });

    it("renders the Try Again button", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      const tryAgainButton = result.container.querySelector(
        "#scheduledpayment-create-failed-tryagain"
      );
      expect(tryAgainButton).toBeInTheDocument();
    });

    it("does not render the in-progress content", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent("Scheduling payment...");
    });

    it("does not render the success content", async () => {
      const result = renderComponent({
        progressState: ProgressState.Failed,
      });
      await waitForVegaReady(result, 500);

      expect(result.container).not.toHaveTextContent("Successful!");
    });
  });

  describe("Closed modal", () => {
    it("renders without errors when open is false", async () => {
      const result = renderComponent({ open: false });
      await waitForVegaReady(result, 500);

      expect(result.container).toBeDefined();
    });
  });
});
