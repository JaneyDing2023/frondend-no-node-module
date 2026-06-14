import { ProgressState } from "@/types/enums/ProgressState";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { screen } from "shadow-dom-testing-library";
import { vi } from "vitest";
import ReceiptTextProgressModal from "./ReceiptTextProgressModal";

// Mock the router
const mockPush = vi.fn();

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

// Mock @/i18n/navigation
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("ReceiptTextProgressModal", () => {
  const defaultProps = {
    modalOpen: true,
    errorText: "Test error message",
    progressState: ProgressState.NotStarted,
    setOpen: vi.fn(),
    onTryAgain: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockPush.mockClear();
  });

  describe("Modal visibility", () => {
    it("renders modal when modalOpen is true", async () => {
      const result = render(
        <ReceiptTextProgressModal {...defaultProps} modalOpen={true} />
      );
      await waitForVegaReady(result, 500);

      const modal = result.container.querySelector("vega-modal");
      expect(modal).toBeInTheDocument();
    });

    it("does not render modal when modalOpen is false", async () => {
      const result = render(
        <ReceiptTextProgressModal {...defaultProps} modalOpen={false} />
      );
      await waitForVegaReady(result, 500);

      const modal = result.container.querySelector("vega-modal");
      expect(modal).not.toHaveAttribute("open");
    });
  });

  describe("InProgress state", () => {
    it("renders loading state correctly", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.InProgress}
        />
      );
      await waitForVegaReady(result, 500);

      // Check modal header and subheader
      expect(screen.getByShadowText("Edit Receipt Text")).toBeInTheDocument();
      expect(
        screen.getByShadowText("View the status of editing your receipt text")
      ).toBeInTheDocument();

      // Check loading content
      expect(
        screen.getByShadowText("Editing receipt text...")
      ).toBeInTheDocument();
      expect(
        screen.getByShadowText(
          "Please stay on this screen while your changes are being saved."
        )
      ).toBeInTheDocument();

      // Check that loading indicator is present
      const loadingIndicator = result.container.querySelector(
        "vega-loading-indicator"
      );
      expect(loadingIndicator).toBeInTheDocument();

      // Check that close button is not visible during progress
      const closeButton = screen.queryByShadowLabelText("Close Button");
      expect(closeButton).not.toBeInTheDocument();
    });
  });

  describe("Succeeded state", () => {
    it("renders success state correctly", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Succeeded}
        />
      );
      await waitForVegaReady(result, 500);

      // Check modal header and subheader
      expect(screen.getByShadowText("Edited Receipt Text")).toBeInTheDocument();
      expect(
        screen.getByShadowText(
          'Click "Exit to Management" to navigate to the management dashboard.'
        )
      ).toBeInTheDocument();

      // Check success content
      expect(screen.getByShadowText("Successful!")).toBeInTheDocument();
      expect(
        screen.getByShadowText("Your receipt text has been edited.")
      ).toBeInTheDocument();

      // Check success content exists (icon is embedded in SuccessCircleCheck component)
      expect(screen.getByShadowText("Successful!")).toBeInTheDocument();
      expect(
        screen.getByShadowText("Your receipt text has been edited.")
      ).toBeInTheDocument();

      // Check exit to management button
      const exitButton = screen.getByShadowText("Exit to Management");
      expect(exitButton).toBeInTheDocument();

      // Check that close button is visible
      const closeButton = screen.getByShadowLabelText("Close Button");
      expect(closeButton).toBeInTheDocument();
    });

    it("navigates to management when Exit to Management button is clicked", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Succeeded}
        />
      );
      await waitForVegaReady(result, 500);

      const exitButton = screen.getByShadowText("Exit to Management");
      await userEvent.click(exitButton);

      expect(mockPush).toHaveBeenCalledWith("/test-merchant/management/");
    });
  });

  describe("Failed state", () => {
    const errorMessage = "Custom error message for testing";

    it("renders failed state correctly", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          errorText={errorMessage}
        />
      );
      await waitForVegaReady(result, 500);

      // Check modal header and subheader
      expect(
        screen.getByShadowText("Edit Receipt Text Failed")
      ).toBeInTheDocument();
      expect(
        screen.getByShadowText(
          'Click "Try Again" to try saving your changes again. To change the text, click "Back." To stop editing and go back to the previous page, click "Cancel."'
        )
      ).toBeInTheDocument();

      // Check failed content
      expect(
        screen.getByShadowText("Oops! We ran into a snag!")
      ).toBeInTheDocument();
      expect(screen.getByShadowText(errorMessage)).toBeInTheDocument();

      // Check failure content exists (icon is embedded in FailedCircleX component)
      expect(
        screen.getByShadowText("Oops! We ran into a snag!")
      ).toBeInTheDocument();
      expect(screen.getByShadowText(errorMessage)).toBeInTheDocument();

      // Check all action buttons
      expect(screen.getByShadowText("Cancel")).toBeInTheDocument();
      expect(screen.getByShadowText("Back")).toBeInTheDocument();
      expect(screen.getByShadowText("Try Again")).toBeInTheDocument();

      // Check that close button is visible
      const closeButton = screen.getByShadowLabelText("Close Button");
      expect(closeButton).toBeInTheDocument();
    });

    it("calls setOpen(false) when Back button is clicked", async () => {
      const mockSetOpen = vi.fn();
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          setOpen={mockSetOpen}
          errorText={errorMessage}
        />
      );
      await waitForVegaReady(result, 500);

      const backButton = screen.getByShadowText("Back");
      await userEvent.click(backButton);

      expect(mockSetOpen).toHaveBeenCalledWith(false);
    });

    it("calls onTryAgain when Try Again button is clicked", async () => {
      const mockOnTryAgain = vi.fn();
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          onTryAgain={mockOnTryAgain}
          errorText={errorMessage}
        />
      );
      await waitForVegaReady(result, 500);

      const tryAgainButton = screen.getByShadowText("Try Again");
      await userEvent.click(tryAgainButton);

      expect(mockOnTryAgain).toHaveBeenCalled();
    });

    it("navigates to management when Cancel button is clicked", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          errorText={errorMessage}
        />
      );
      await waitForVegaReady(result, 500);

      const cancelButton = screen.getByShadowText("Cancel");
      await userEvent.click(cancelButton);

      expect(mockPush).toHaveBeenCalledWith("/test-merchant/management/");
    });
  });

  describe("NotStarted state", () => {
    it("renders with default header and subheader for NotStarted state", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.NotStarted}
        />
      );
      await waitForVegaReady(result, 500);

      // Check modal header and subheader (should be default values)
      expect(screen.getByShadowText("Edit Receipt Text")).toBeInTheDocument();
      expect(
        screen.getByShadowText("View the status of editing your receipt text")
      ).toBeInTheDocument();

      // Should not show any of the state-specific content
      expect(
        screen.queryByShadowText("Editing receipt text...")
      ).not.toBeInTheDocument();
      expect(screen.queryByShadowText("Successful!")).not.toBeInTheDocument();
      expect(
        screen.queryByShadowText("Oops! We ran into a snag!")
      ).not.toBeInTheDocument();

      // Check that close button is visible
      const closeButton = screen.getByShadowLabelText("Close Button");
      expect(closeButton).toBeInTheDocument();
    });
  });

  describe("Modal backdrop and close behavior", () => {
    it("renders with static backdrop", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Succeeded}
        />
      );
      await waitForVegaReady(result, 500);

      const modal = result.container.querySelector("vega-modal");
      expect(modal).toHaveAttribute("backdrop", "static");
    });

    it("hides close button during InProgress state", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.InProgress}
        />
      );
      await waitForVegaReady(result, 500);

      const closeButton = screen.queryByShadowLabelText("Close Button");
      expect(closeButton).not.toBeInTheDocument();
    });

    it("shows close button for non-InProgress states", async () => {
      const states = [
        ProgressState.NotStarted,
        ProgressState.Succeeded,
        ProgressState.Failed,
      ];

      for (const state of states) {
        const result = render(
          <ReceiptTextProgressModal {...defaultProps} progressState={state} />
        );
        await waitForVegaReady(result, 500);

        const closeButton = screen.getByShadowLabelText("Close Button");
        expect(closeButton).toBeInTheDocument();

        result.unmount();
      }
    });
  });

  describe("Button icons", () => {
    it("renders correct icons for buttons in success state", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Succeeded}
        />
      );
      await waitForVegaReady(result, 500);

      const exitButton = result.container.querySelector(
        '[id="receipt-text-edit-management"]'
      );
      expect(exitButton).toHaveAttribute("icon", "fa-solid fa-share");
    });

    it("renders correct icons for buttons in failed state", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          errorText="Test error"
        />
      );
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        '[id="receipt-text-edit-failed-back"]'
      );
      expect(backButton).toHaveAttribute("icon", "fa-solid fa-chevron-left");

      const tryAgainButton = result.container.querySelector(
        '[id="receipt-text-edit-failed-tryagain"]'
      );
      expect(tryAgainButton).toHaveAttribute(
        "icon",
        "fa-solid fa-rotate-right"
      );
    });
  });

  describe("Button variants", () => {
    it("renders correct button variants in failed state", async () => {
      const result = render(
        <ReceiptTextProgressModal
          {...defaultProps}
          progressState={ProgressState.Failed}
          errorText="Test error"
        />
      );
      await waitForVegaReady(result, 500);

      const cancelButton = result.container.querySelector(
        '[id="receipt-text-edit-failed-cancel"]'
      );
      expect(cancelButton).toHaveAttribute("variant", "secondary");

      const backButton = result.container.querySelector(
        '[id="receipt-text-edit-failed-back"]'
      );
      expect(backButton).toHaveAttribute("variant", "secondary");

      const tryAgainButton = result.container.querySelector(
        '[id="receipt-text-edit-failed-tryagain"]'
      );
      expect(tryAgainButton).not.toHaveAttribute("variant");
    });
  });
});
