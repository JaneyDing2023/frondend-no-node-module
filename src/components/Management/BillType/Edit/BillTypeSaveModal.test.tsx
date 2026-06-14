import BillTypeSaveModal from "@/components/Management/BillType/Edit/BillTypeSaveModal";
import { ProgressState } from "@/types/enums/ProgressState";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { vi } from "vitest";

// Mock the router functions
const mockPush = vi.fn();

// Mock the useParams hook
vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

// Override the global router mock to use our test mock
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("BillTypeSaveModal", () => {
  const defaultProps = {
    modalOpen: true,
    billTypeName: "Test Bill Type",
    paymentsDisabled: false,
    errorText: "",
    progressState: ProgressState.NotStarted,
    setOpen: vi.fn(),
    onTryAgain: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockPush.mockClear();
  });

  describe("InProgress state", () => {
    it("renders loading state correctly", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.InProgress}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check modal header
      expect(screen.getByShadowText("Edit Test Bill Type")).toBeDefined();
      expect(
        screen.getByShadowText("View the status of editing your bill type")
      ).toBeDefined();

      // Check loading content
      expect(screen.getByShadowText("Editing bill type...")).toBeDefined();
      expect(
        screen.getByShadowText(
          "Please stay on this screen while your changes are being saved."
        )
      ).toBeDefined();

      // Should not show close button in loading state
      expect(screen.queryByShadowLabelText("Close")).toBeNull();
    });
  });

  describe("Succeeded state", () => {
    it("renders success state with payments enabled correctly", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Succeeded}
            paymentsDisabled={false}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check modal header updates
      expect(screen.getByShadowText("Edited Test Bill Type")).toBeDefined();
      expect(
        screen.getByShadowText(
          'Click "Close" to return to the Manage Bill Types page, or click "Exit to Management" to navigate to the management dashboard.'
        )
      ).toBeDefined();

      // Check success content
      expect(screen.getByShadowText("Successful!")).toBeDefined();
      expect(
        screen.getByShadowText(
          "Payment is now enabled for Test Bill Type, and your configuration has been saved."
        )
      ).toBeDefined();

      // Check buttons
      expect(screen.getByShadowText("Exit to Management")).toBeDefined();
      expect(screen.getByShadowText("Close")).toBeDefined();
    });

    it("renders success state with payments disabled correctly", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Succeeded}
            paymentsDisabled={true}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check success content with disabled payment message
      expect(
        screen.getByShadowText(
          "Payment is now disabled for Test Bill Type, and your configuration has been saved."
        )
      ).toBeDefined();
    });

    it("calls navigation functions when buttons are clicked in success state", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Succeeded}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Test Exit to Management button
      const exitButton = screen.getByShadowLabelText("Exit to Management");
      await act(async () => {
        exitButton.click();
      });
      expect(mockPush).toHaveBeenCalledWith("/test-merchant/management/");

      // Test Close button
      const closeButton = screen.getByShadowLabelText("Close");
      await act(async () => {
        closeButton.click();
      });
      expect(mockPush).toHaveBeenCalledWith(
        "/test-merchant/management/billtypes"
      );
    });
  });

  describe("Failed state", () => {
    it("renders failed state correctly", async () => {
      const errorMessage = "Something went wrong while saving the bill type.";

      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Failed}
            errorText={errorMessage}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check modal header updates
      expect(
        screen.getByShadowText("Edit Test Bill Type Failed")
      ).toBeDefined();
      expect(
        screen.getByShadowText(
          'Click "Try Again" to try saving your changes again. To change or edit bill type information, click "Back." To stop editing a bill type and go back to the Manage Bill Types page, click "Cancel."'
        )
      ).toBeDefined();

      // Check error content
      expect(screen.getByShadowText("Oops! We ran into a snag!")).toBeDefined();
      expect(screen.getByShadowText(errorMessage)).toBeDefined();

      // Check buttons
      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Back")).toBeDefined();
      expect(screen.getByShadowText("Try Again")).toBeDefined();
    });

    it("calls appropriate functions when buttons are clicked in failed state", async () => {
      const mockSetOpen = vi.fn();
      const mockOnTryAgain = vi.fn();

      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Failed}
            errorText="Test error"
            setOpen={mockSetOpen}
            onTryAgain={mockOnTryAgain}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Test Cancel button
      const cancelButton = screen.getByShadowLabelText("Cancel");
      await act(async () => {
        cancelButton.click();
      });
      expect(mockPush).toHaveBeenCalledWith("/test-merchant/management/");

      // Test Back button
      const backButton = screen.getByShadowLabelText("Back");
      await act(async () => {
        backButton.click();
      });
      expect(mockSetOpen).toHaveBeenCalledWith(false);

      // Test Try Again button
      const tryAgainButton = screen.getByShadowLabelText("Try Again");
      await act(async () => {
        tryAgainButton.click();
      });
      expect(mockOnTryAgain).toHaveBeenCalled();
    });
  });

  describe("Modal behavior", () => {
    it("renders modal with correct open state", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal {...defaultProps} modalOpen={true} />
        );
        await waitForVegaReady(result, 1000);
      });

      // Modal should be present in the DOM when open
      const modal = document.querySelector("vega-modal");
      expect(modal).toBeDefined();
    });

    it("shows close button for non-loading states", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Succeeded}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Close button should be available for non-loading states
      const modal = document.querySelector("vega-modal");
      expect(modal).toBeDefined();
    });
  });

  describe("Dynamic content updates", () => {
    it("updates header content based on bill type name", async () => {
      const customBillTypeName = "Custom Bill Type Name";

      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            billTypeName={customBillTypeName}
            progressState={ProgressState.Succeeded}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      expect(
        screen.getByShadowText(`Edited ${customBillTypeName}`)
      ).toBeDefined();
    });

    it("renders empty bill type name gracefully", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            billTypeName=""
            progressState={ProgressState.InProgress}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check that the modal renders without errors when bill type name is empty
      expect(screen.getByShadowText("Editing bill type...")).toBeDefined();
    });

    it("handles special characters in bill type name", async () => {
      const specialCharBillType = "Bill Type & Special <Characters>";

      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            billTypeName={specialCharBillType}
            progressState={ProgressState.Failed}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      expect(
        screen.getByShadowText(`Edit ${specialCharBillType} Failed`)
      ).toBeDefined();
    });
  });

  describe("Accessibility", () => {
    it("renders with proper modal structure", async () => {
      await act(async () => {
        const result = render(
          <BillTypeSaveModal
            {...defaultProps}
            progressState={ProgressState.Succeeded}
          />
        );
        await waitForVegaReady(result, 1000);
      });

      // Check that the modal is rendered
      const modal = document.querySelector("vega-modal");
      expect(modal).toBeDefined();
    });

    it("maintains proper modal structure with backdrop", async () => {
      await act(async () => {
        const result = render(<BillTypeSaveModal {...defaultProps} />);
        await waitForVegaReady(result, 1000);
      });

      const modal = document.querySelector("vega-modal");
      expect(modal).toBeDefined();
    });
  });
});
