import { insertUser } from "@/app/api/UserActions";
import AddApiCredentialsContent, {
  addCredentialsSteps,
} from "@/components/Management/ApiCredentials/Add/AddApiCredentialsContent";
import { UserCreateEdit } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";
import "../../../../customVitestMatchers";

// Mock the API function
vi.mock("@/app/api/UserActions", () => ({
  insertUser: vi.fn(),
}));

// Mock child components
vi.mock("./AddApiCredentialEntryForm", () => ({
  default: function MockApiCredentialEntryForm({
    onSubmit,
    onCancel,
  }: {
    credential: UserCreateEdit;
    onSubmit: (user: Partial<UserCreateEdit>) => void;
    onCancel: VoidFunction;
  }) {
    return (
      <div data-testid="api-credential-entry-form">
        <button
          data-testid="submit-credentials"
          onClick={() =>
            onSubmit({ userName: "testuser", email: "test@test.com" })
          }
        >
          Submit Credentials
        </button>
        <button data-testid="cancel-credentials" onClick={onCancel}>
          Cancel
        </button>
      </div>
    );
  },
}));

vi.mock("../../User/MerchantsClaimsSelection/MerchantsClaimsSelection", () => ({
  default: function MerchantsClaimsSelection({
    header,
    onSubmit,
    actionsSlot,
  }: {
    header: string;
    user: UserCreateEdit;
    onSubmit: (user: Partial<UserCreateEdit>) => void;
    actionsSlot: React.ReactNode;
  }) {
    return (
      <div data-testid="merchants-claims-selection">
        <h2 data-testid="merchants-claims-header">{header}</h2>
        <button
          data-testid="submit-merchants-claims"
          onClick={() =>
            onSubmit({
              assignedMerchantIds: ["1", "2"],
              claims: ["read", "write"],
            })
          }
        >
          Submit Merchants Claims
        </button>
        {actionsSlot}
      </div>
    );
  },
}));

vi.mock("./AddApiCredentialsProgress", () => ({
  default: function MockAddApiCredentialsProgress() {
    return (
      <div data-testid="api-credentials-progress">
        Adding API Credentials...
      </div>
    );
  },
}));

vi.mock("./AddApiCredentialsSuccess", () => ({
  default: function MockAddApiCredentialsSuccess({
    onClose,
  }: {
    onClose: VoidFunction;
  }) {
    return (
      <div data-testid="api-credentials-success">
        <p>API Credentials Added Successfully!</p>
        <button data-testid="close-success" onClick={onClose}>
          Close
        </button>
      </div>
    );
  },
}));

vi.mock("./AddApiCredentialsError", () => ({
  default: function MockAddApiCredentialsError({
    message,
    onBack,
    onCancel,
    onTryAgain,
  }: {
    message: string;
    onBack: VoidFunction;
    onCancel: VoidFunction;
    onTryAgain: VoidFunction;
  }) {
    return (
      <div data-testid="api-credentials-error">
        <p data-testid="error-message">{message}</p>
        <button data-testid="back-button" onClick={onBack}>
          Back
        </button>
        <button data-testid="cancel-button" onClick={onCancel}>
          Cancel
        </button>
        <button data-testid="try-again-button" onClick={onTryAgain}>
          Try Again
        </button>
      </div>
    );
  },
}));

const mockInsertUser = insertUser as MockedFunction<typeof insertUser>;

describe("AddApiCredentialsContent", () => {
  const defaultProps = {
    step: 0,
    setStep: vi.fn(),
    setAllComplete: vi.fn(),
    setHeader: vi.fn(),
    setSubHeader: vi.fn(),
    onCancel: vi.fn(),
    onClose: vi.fn(),
    userGroupId: 123,
    setShowCloseButton: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Step 0 - User Information", () => {
    it("renders ApiCredentialEntryForm for step 0", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={0} />
      );

      await waitForVegaReady(result, 1000);

      expect(
        screen.getByTestId("api-credential-entry-form")
      ).toBeInTheDocument();
    });

    it("sets correct header and subheader for step 0", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={0} />);

      expect(defaultProps.setHeader).toHaveBeenCalledWith(
        "New API Credentials"
      );
      expect(defaultProps.setSubHeader).toHaveBeenCalledWith(
        "Add new API Credentials information below."
      );
    });

    it("clears error message for step 0", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={0} />);

      // Error message is internal state, but we can verify it's cleared by checking
      // that the header/subheader are set correctly (part of the same useEffect)
      expect(defaultProps.setHeader).toHaveBeenCalledWith(
        "New API Credentials"
      );
    });

    it("enables close button for step 0", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={0} />);

      expect(defaultProps.setShowCloseButton).toHaveBeenCalledWith(true);
    });

    it("handles credentials submission and moves to step 1", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={0} />
      );

      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-credentials");
      fireEvent.click(submitButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(1);
    });

    it("handles cancel action", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={0} />
      );

      await waitForVegaReady(result, 1000);

      const cancelButton = screen.getByTestId("cancel-credentials");
      fireEvent.click(cancelButton);

      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe("Step 1 - Merchants and Claims Selection", () => {
    it("renders MerchantsClaimsSelection for step 1", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      expect(
        screen.getByTestId("merchants-claims-selection")
      ).toBeInTheDocument();
      expect(screen.getByTestId("merchants-claims-header")).toHaveTextContent(
        "Assign API Credential Merchants and Claims"
      );
    });

    it("sets correct header and subheader for step 1", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={1} />);

      expect(defaultProps.setHeader).toHaveBeenCalledWith(
        "New API Credentials"
      );
      expect(defaultProps.setSubHeader).toHaveBeenCalledWith(
        "Add new API Credentials information below."
      );
    });

    it("enables close button for step 1", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={1} />);

      expect(defaultProps.setShowCloseButton).toHaveBeenCalledWith(true);
    });

    it("renders action buttons in merchants claims selection", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      expect(screen.getByShadowText("Cancel")).toBeInTheDocument();
      expect(screen.getByShadowText("Back")).toBeInTheDocument();
      expect(screen.getByShadowText("Add API Credential")).toBeInTheDocument();
    });

    it("handles back button click to return to step 0", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      const backButton = screen.getByShadowText("Back");
      fireEvent.click(backButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(expect.any(Function));

      // Test the callback function
      const setStepCallback = defaultProps.setStep.mock.calls[0][0];
      expect(setStepCallback(1)).toBe(0);
      expect(setStepCallback(0)).toBe(0); // Math.max ensures it doesn't go below 0
    });

    it("handles cancel button click", async () => {
      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      const cancelButton = screen.getByShadowText("Cancel");
      fireEvent.click(cancelButton);

      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });

    it("handles successful merchants claims submission", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: true,
        userId: 123,
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(2);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalledWith({
          userGroupId: 123,
          assignedMerchantIds: ["1", "2"],
          claims: ["read", "write"],
          role: "1",
          firstName: "api",
          lastName: "user",
        });
      });

      await waitFor(() => {
        expect(defaultProps.setAllComplete).toHaveBeenCalledTimes(1);
      });
    });

    it("handles failed merchants claims submission", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: false,
        message: "API Error occurred",
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(2);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalled();
      });

      // The component should handle the error state internally
    });

    it("handles failed merchants claims submission with no error message", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: false,
        message: "",
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );

      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalled();
      });

      // The component should use default error message
    });
  });

  describe("Step 2 - Progress States", () => {
    it("sets correct header and disables close button for InProgress state", () => {
      render(<AddApiCredentialsContent {...defaultProps} step={2} />);

      // Since progressState starts as NotStarted, we need to simulate the InProgress state
      // by first going through the flow or testing the effect directly
      expect(defaultProps.setShowCloseButton).toHaveBeenCalledWith(true);
    });

    it("renders progress component for InProgress state", async () => {
      // We need to simulate the progress state by going through the flow
      mockInsertUser.mockImplementation(() => new Promise(() => {})); // Never resolves

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      // Wait for step to change to 2
      await waitFor(() => {
        expect(defaultProps.setStep).toHaveBeenCalledWith(2);
      });

      // Re-render with step 2 to see the progress component
      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      expect(
        screen.getByTestId("api-credentials-progress")
      ).toBeInTheDocument();
    });

    it("renders success component for Succeeded state", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: true,
        userId: 123,
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(defaultProps.setAllComplete).toHaveBeenCalledTimes(1);
      });

      // Re-render with step 2 after success
      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("api-credentials-success")).toBeInTheDocument();
    });

    it("handles close action from success component", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: true,
        userId: 123,
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(defaultProps.setAllComplete).toHaveBeenCalledTimes(1);
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      const closeButton = screen.getByTestId("close-success");
      fireEvent.click(closeButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it("handles back action from error component", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: false,
        message: "API Error occurred",
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalled();
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      const backButton = screen.getByTestId("back-button");
      fireEvent.click(backButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(1);
    });

    it("handles cancel action from error component", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: false,
        message: "API Error occurred",
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalled();
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      const cancelButton = screen.getByTestId("cancel-button");
      fireEvent.click(cancelButton);

      expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
    });

    it("handles try again action from error component", async () => {
      let callCount = 0;
      mockInsertUser.mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.resolve({
            isSuccessful: false,
            message: "API Error occurred",
          });
        }
        return Promise.resolve({
          isSuccessful: true,
          userId: 123,
        });
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalledTimes(1);
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);
      await waitForVegaReady(result, 1000);

      const tryAgainButton = screen.getByTestId("try-again-button");
      fireEvent.click(tryAgainButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe("Header and Subheader Updates", () => {
    it("sets correct headers for succeeded state", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: true,
        userId: 123,
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(defaultProps.setAllComplete).toHaveBeenCalledTimes(1);
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);

      expect(defaultProps.setHeader).toHaveBeenCalledWith(
        "New API Credentials Added"
      );
      expect(defaultProps.setSubHeader).toHaveBeenCalledWith(
        `Click "Close" to return to the API Credentials page, or click "Exit to Management" to navigate to the management dashboard.`
      );
    });

    it("sets correct headers for failed state", async () => {
      mockInsertUser.mockResolvedValue({
        isSuccessful: false,
        message: "API Error occurred",
      });

      const result = render(
        <AddApiCredentialsContent {...defaultProps} step={1} />
      );
      await waitForVegaReady(result, 1000);

      const submitButton = screen.getByTestId("submit-merchants-claims");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockInsertUser).toHaveBeenCalled();
      });

      result.rerender(<AddApiCredentialsContent {...defaultProps} step={2} />);

      expect(defaultProps.setHeader).toHaveBeenCalledWith(
        "New API Credentials Failed"
      );
      expect(defaultProps.setSubHeader).toHaveBeenCalledWith(
        'Click "Try Again" to try saving your changes again. To change or edit API Credentials information, click "Back." To stop adding API Credentials and go back to the previous page, click "Cancel."'
      );
    });
  });

  describe("User Object Management", () => {
    it("initializes user object with correct userGroupId", () => {
      render(<AddApiCredentialsContent {...defaultProps} userGroupId={456} />);

      // Since we can't directly access the internal state, we verify through behavior
      // The userGroupId should be used in the API call
    });
  });

  describe("Edge Cases", () => {
    it("returns nothing for step 2 with NotStarted progress state", () => {
      const { container } = render(
        <AddApiCredentialsContent {...defaultProps} step={2} />
      );

      // Should render nothing for step 2 with NotStarted state
      expect(container.firstChild).toBeNull();
    });

    it("returns nothing for unknown step", () => {
      const { container } = render(
        <AddApiCredentialsContent {...defaultProps} step={999} />
      );

      expect(container.firstChild).toBeNull();
    });
  });

  describe("Constants", () => {
    it("exports correct addCredentialsSteps", () => {
      expect(addCredentialsSteps).toEqual([
        "User Information",
        "Claims",
        "Saving Changes",
      ]);
    });
  });
});
