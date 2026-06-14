import AddApiCredentialsUserInformationForm from "@/components/Management/ApiCredentials/Add/AddApiCredentialEntryForm";
import { UserCreateEdit } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { fireEvent, render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import "../../../../customVitestMatchers";

// Mock the PasswordGroup component
vi.mock("@/components/PasswordGroup/PasswordGroup", () => ({
  default: function MockPasswordGroup({
    required,
    password,
    confirmPassword,
  }: {
    required: boolean;
    password?: string;
    confirmPassword?: string;
  }) {
    return (
      <div data-testid="password-group">
        <input
          data-testid="password-input"
          value={password || ""}
          readOnly
          aria-label="Password"
          required={required}
        />
        <input
          data-testid="confirm-password-input"
          value={confirmPassword || ""}
          readOnly
          aria-label="Confirm Password"
          required={required}
        />
      </div>
    );
  },
}));

// Mock the PageCard component
vi.mock("@/components/Page/PageCard", () => ({
  default: function MockPageCard({
    header,
    children,
  }: {
    header: string;
    headerVariant?: string;
    children: React.ReactNode;
  }) {
    return (
      <div data-testid="page-card">
        <h2 data-testid="page-card-header">{header}</h2>
        {children}
      </div>
    );
  },
}));

describe("AddApiCredentialsUserInformationForm", () => {
  const mockCredential: UserCreateEdit = {
    userId: 0,
    userGroupId: 1,
    firstName: "",
    middleName: "",
    lastName: "",
    userName: "testuser",
    email: "test@example.com",
    emailConfirmed: true,
    role: "user",
    isActive: true,
    claims: [],
    isLockedOut: false,
    mfaPreferredFactor: null,
    b2cObjectId: null,
    linkedUsers: [],
    assignedMerchantIds: [],
    password: "tempPassword123",
    confirmPassword: "tempPassword123",
  };

  const mockOnCancel = vi.fn();
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the form with correct header", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByTestId("page-card-header")).toHaveTextContent(
      "API Credentials Information"
    );
  });

  it("renders all required form fields", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    // Check for API Username input
    expect(screen.getByShadowLabelText("API Username")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("API Username")).toHaveValue("testuser");

    // Check for Email input
    expect(screen.getByShadowLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByShadowLabelText("Email Address")).toHaveValue(
      "test@example.com"
    );

    // Check for Password Group
    expect(screen.getByTestId("password-group")).toBeInTheDocument();
  });

  it("renders form fields with correct attributes", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    const usernameInput = screen.getByShadowLabelText("API Username");
    expect(usernameInput).toHaveAttribute("maxlength", "50");
    expect(
      result.container.querySelector('vega-input[id="userName"]')
    ).vegaToBeRequired();

    const emailInput = screen.getByShadowLabelText("Email Address");
    expect(emailInput).toHaveAttribute("maxlength", "70");
    expect(emailInput).toHaveAttribute("type", "email");
    expect(
      result.container.querySelector('vega-input[id="email"]')
    ).vegaToBeRequired();
  });

  it("renders password group with correct values", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByTestId("password-input")).toHaveValue("tempPassword123");
    expect(screen.getByTestId("confirm-password-input")).toHaveValue(
      "tempPassword123"
    );
  });

  it("renders Cancel and Next buttons", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    const cancelButton = screen.getByShadowText("Cancel");
    const nextButton = screen.getByShadowText("Next");

    expect(cancelButton).toBeInTheDocument();
    expect(nextButton).toBeInTheDocument();
  });

  it("calls onCancel when Cancel button is clicked", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    const cancelButton = screen.getByShadowText("Cancel");
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it("renders with empty credential values", async () => {
    const emptyCredential: UserCreateEdit = {
      ...mockCredential,
      userName: "",
      email: "",
      password: "",
      confirmPassword: "",
    };

    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={emptyCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByShadowLabelText("API Username")).toHaveValue("");
    expect(screen.getByShadowLabelText("Email Address")).toHaveValue("");
    expect(screen.getByTestId("password-input")).toHaveValue("");
    expect(screen.getByTestId("confirm-password-input")).toHaveValue("");
  });

  it("form has blur validation disabled", async () => {
    const result = render(
      <AddApiCredentialsUserInformationForm
        credential={mockCredential}
        onCancel={mockOnCancel}
        onSubmit={mockOnSubmit}
      />
    );

    await waitForVegaReady(result, 1000);

    const form = result.container.querySelector(
      '[data-vega-form="user-information-form"]'
    );
    expect(form).toHaveAttribute("disable-blur-validation");
  });
});
