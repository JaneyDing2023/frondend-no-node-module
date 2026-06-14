import ReceiptTextContent from "@/components/Management/ReceiptText/ReceiptTextContent";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

// Mock the API actions
const mockUpdateReceiptTextConfiguration = vi.fn();

vi.mock(
  "@/app/api/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    updateReceiptTextConfiguration: (...args: unknown[]) =>
      mockUpdateReceiptTextConfiguration(...args),
  })
);

// Mock the ReceiptTextProgressModal to avoid complexity
vi.mock("./ReceiptTextProgressModal", () => ({
  default: ({
    modalOpen,
    progressState,
    errorText,
    setOpen,
    onTryAgain,
  }: {
    modalOpen: boolean;
    progressState: string;
    errorText: string;
    setOpen: (value: boolean) => void;
    onTryAgain: () => void;
  }) => (
    <div data-testid="receipt-text-progress-modal">
      {modalOpen && (
        <div>
          <span data-testid="modal-open">Modal is open</span>
          <span data-testid="progress-state">Progress: {progressState}</span>
          <span data-testid="error-text">Error: {errorText}</span>
          <button onClick={() => setOpen(false)} data-testid="close-modal">
            Close
          </button>
          <button onClick={onTryAgain} data-testid="try-again">
            Try Again
          </button>
        </div>
      )}
    </div>
  ),
}));

const renderComponent = (receiptText: string = "Test receipt text") => {
  return render(
    <NextIntlClientProvider locale="en">
      <ReceiptTextContent receiptText={receiptText} />
    </NextIntlClientProvider>
  );
};

describe("ReceiptTextContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("renders the page header with back button", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(screen.getAllByShadowText("Receipt Text")).toBeDefined();
      expect(
        screen.getByShadowText("Leave a note at the bottom of each receipt.")
      ).toBeDefined();
    });

    it("renders the edit form title and description", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Edit Receipt Text")).toBeDefined();
      expect(
        screen.getByShadowText(
          "Change the message that is displayed below every transaction receipt to provide helpful information or a note."
        )
      ).toBeDefined();
    });

    it("renders the receipt text textarea with correct attributes", async () => {
      const receiptText = "Custom receipt message";
      const result = renderComponent(receiptText);
      await waitForVegaReady(result, 500);

      const textarea = result.container.querySelector("#receiptText");
      expect(textarea).toBeDefined();
      expect(textarea).toHaveValue(receiptText);
      expect(textarea?.getAttribute("max-length")).toBe("200");
      expect(textarea?.getAttribute("data-vega-form")).toBe("receiptText");
    });

    it("renders the save button", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const saveButton = screen.getByShadowText("Save Changes");
      expect(saveButton).toBeDefined();
    });

    it("renders with empty receipt text", async () => {
      const result = renderComponent("");
      await waitForVegaReady(result, 500);

      const textarea = result.container.querySelector("#receiptText");
      expect(textarea).toHaveValue("");
    });

    it("renders with long receipt text", async () => {
      const longText =
        "This is a very long receipt text message that approaches the maximum character limit allowed by the textarea field for testing purposes";
      const result = renderComponent(longText);
      await waitForVegaReady(result, 500);

      const textarea = result.container.querySelector("#receiptText");
      expect(textarea).toHaveValue(longText);
    });
  });
});
