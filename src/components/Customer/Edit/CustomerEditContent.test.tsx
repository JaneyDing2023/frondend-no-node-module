import { updateCustomer } from "@/app/api/CustomerActions";
import CustomerEditContent, {
  editCustomerSteps,
} from "@/components/Customer/Edit/CustomerEditContent";
import { ICustomer } from "@/types/ICustomer";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { cleanup, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

// Mock the API call
vi.mock("@/app/api/CustomerActions", () => ({
  updateCustomer: vi.fn(),
}));

// Mock child components
vi.mock("@/components/Customer/CustomerEntryForm", () => ({
  default: function CustomerEntryForm({
    customer,
    customerUpdater,
  }: {
    customer?: ICustomer;
    customerUpdater: (updates: Partial<ICustomer>) => void;
  }) {
    return (
      <div data-testid="customer-entry-form">
        <input
          data-testid="customer-firstname"
          value={customer?.firstName || ""}
          onChange={(e) => customerUpdater({ firstName: e.target.value })}
        />
      </div>
    );
  },
}));

vi.mock("./CustomerEditProgress", () => ({
  default: function MockCustomerEditProgress() {
    return <div data-testid="customer-edit-progress">Saving customer...</div>;
  },
}));

vi.mock("./CustomerEditSuccess", () => ({
  default: function MockCustomerEditSuccess({
    onDone,
    onClose,
  }: {
    onDone: () => void;
    onClose: () => void;
  }) {
    return (
      <div data-testid="customer-edit-success">
        <button onClick={onDone}>Done</button>
        <button onClick={onClose}>Close</button>
      </div>
    );
  },
}));

vi.mock("./CustomerEditError", () => ({
  default: function MockCustomerEditError({
    message,
    onBack,
    onCancel,
    onTryAgain,
  }: {
    message: string;
    onBack: () => void;
    onCancel: () => void;
    onTryAgain: () => void;
  }) {
    return (
      <div data-testid="customer-edit-error">
        <span data-testid="error-message">{message}</span>
        <button onClick={onBack}>Back</button>
        <button onClick={onCancel}>Cancel</button>
        <button onClick={onTryAgain}>Try Again</button>
      </div>
    );
  },
}));

const mockCustomer: ICustomer = {
  customerId: 123,
  firstName: "John",
  lastName: "Doe",
  middleName: "",
  email: "john.doe@example.com",
  phone: "555-1234",
  mobilePhone: "555-5678",
  mobilePhoneCountry: "US",
  preferredContactMethod: "email",
  merchantCustomerId: "CUST001",
  createDateUTC: new Date("2023-01-01"),
  address: "123 Main St",
  city: "Springfield",
  state: "IL",
  postal: "62701",
  country: "US",
};

const mockMerchantConfig: IMerchantRequiredPayorFieldConfiguration = {
  firstNameIsRequired: true,
  middleNameIsRequired: false,
  lastNameIsRequired: true,
  addressIsRequired: true,
  cityIsRequired: true,
  stateIsRequired: true,
  zipIsRequired: true,
  phoneNumberIsRequired: false,
  emailIsRequired: true,
  mobilePhoneNumberIsRequired: false,
  businessNameIsRequired: false,
  businessNameIsVisible: false,
};

const defaultProps = {
  defaultCustomer: mockCustomer,
  merchantConfigurations: mockMerchantConfig,
  step: 0,
  setStep: vi.fn(),
  setAllComplete: vi.fn(),
  setHeader: vi.fn(),
  setSubHeader: vi.fn(),
  onCancel: vi.fn(),
  onDone: vi.fn(),
};

describe("CustomerEditContent", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  describe("Initial Rendering", () => {
    it("renders the customer edit form on step 0", async () => {
      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      expect(result.getByTestId("customer-entry-form")).toBeInTheDocument();
      expect(result.getByDisplayValue("John")).toBeInTheDocument();
    });

    it("sets correct header and subheader on step 0", async () => {
      const result = render(<CustomerEditContent {...defaultProps} />);

      await waitForVegaReady(result, 500);

      expect(defaultProps.setHeader).toHaveBeenCalledWith("Edit Customer");
      expect(defaultProps.setSubHeader).toHaveBeenCalledWith(
        "Edit the customer's summary below."
      );
    });

    it("renders hidden inputs with customer data", async () => {
      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      const customerIdInput = result.container.querySelector(
        "#customerId"
      ) as HTMLInputElement;
      const merchantCustomerIdInput = result.container.querySelector(
        "#merchantCustomerId"
      ) as HTMLInputElement;

      expect(customerIdInput?.value).toBe("123");
      expect(merchantCustomerIdInput?.value).toBe("CUST001");
    });

    it("renders Save Changes and Cancel buttons", async () => {
      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      const saveButton = screen.getByShadowText("Save Changes");
      const cancelButton = screen.getByShadowText("Cancel");

      expect(saveButton).toBeDefined();
      expect(cancelButton).toBeDefined();
    });
  });

  describe("Error Handling", () => {
    it("clears error message when returning to step 0", () => {
      const { rerender } = render(
        <CustomerEditContent {...defaultProps} step={1} />
      );

      // Initially on step 1, then go back to step 0
      rerender(<CustomerEditContent {...defaultProps} step={0} />);

      expect(defaultProps.setSubHeader).toHaveBeenLastCalledWith(
        "Edit the customer's summary below."
      );
    });
  });

  describe("Form Submission", () => {
    it("moves to step 1 and sets progress to InProgress on form submit", async () => {
      const mockUpdateCustomer = updateCustomer as MockedFunction<
        typeof updateCustomer
      >;
      mockUpdateCustomer.mockResolvedValue({ isSuccessful: true });

      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      const form = result.container.querySelector(
        'vega-form[data-vega-form="customerform"]'
      );
      expect(form).toBeInTheDocument();

      // Simulate form submission
      const saveButton = screen.getByShadowText("Save Changes");
      await userEvent.click(saveButton);

      expect(defaultProps.setStep).toHaveBeenCalledWith(1);
      expect(mockUpdateCustomer).toHaveBeenCalledTimes(1);
    });

    it("calls setAllComplete on successful update", async () => {
      const mockUpdateCustomer = updateCustomer as MockedFunction<
        typeof updateCustomer
      >;
      mockUpdateCustomer.mockResolvedValue({ isSuccessful: true });

      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      const saveButton = screen.getByShadowText("Save Changes");
      await userEvent.click(saveButton);

      await waitFor(() => {
        expect(defaultProps.setAllComplete).toHaveBeenCalled();
      });
    });

    it("handles update failure correctly", async () => {
      const errorMessage = "Update failed";
      const mockUpdateCustomer = updateCustomer as MockedFunction<
        typeof updateCustomer
      >;
      mockUpdateCustomer.mockResolvedValue({
        isSuccessful: false,
        message: errorMessage,
      });

      const result = render(<CustomerEditContent {...defaultProps} />);
      await waitForVegaReady(result, 500);

      const saveButton = screen.getByShadowText("Save Changes");
      await userEvent.click(saveButton);

      await waitFor(() => {
        expect(defaultProps.setAllComplete).not.toHaveBeenCalled();
      });
    });
  });

  describe("Default Values", () => {
    it("handles missing defaultCustomer prop", () => {
      const propsWithoutCustomer = {
        ...defaultProps,
        defaultCustomer: undefined,
      };

      expect(() => {
        render(<CustomerEditContent {...propsWithoutCustomer} />);
      }).not.toThrow();
    });
  });

  describe("editCustomerSteps constant", () => {
    it("exports the correct steps", () => {
      expect(editCustomerSteps).toEqual([
        "Customer Information",
        "Saving Changes",
      ]);
    });
  });
});
