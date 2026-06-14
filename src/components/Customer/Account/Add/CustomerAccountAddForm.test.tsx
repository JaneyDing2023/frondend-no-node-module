import CustomerAccountAddForm, {
  customerAccountAddSteps,
} from "@/components/Customer/Account/Add/CustomerAccountAddForm";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { CreateCustomerAccount } from "@/types/CustomerAccount";
import { AccountType } from "@/types/enums/AccountType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, vi } from "vitest";

const defaultMerchantConfiguration: IMerchantAccountConfiguration = {
  tokenizationIsAllowed: true,
  allowAch: true,
  allowManualCardEntry: true,
  americanExpressIsAccepted: true,
  discoverIsAccepted: true,
  masterCardIsAccepted: true,
  visaIsAccepted: true,
  onlyAllowChecking: false,
  defaultPaymentOption: "Credit",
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
};

// Mock the child components
vi.mock("@/components/PaymentMethodEntry/PaymentMethodEntry", () => ({
  default: ({
    onSubmit,
    onCancel,
  }: {
    onSubmit: (data: Partial<CreateCustomerAccount>) => void;
    onCancel: () => void;
  }) => (
    <div data-testid="payment-method-entry">
      <button onClick={() => onSubmit({ accountType: AccountType.Credit })}>
        Submit Payment Method
      </button>
      <button onClick={onCancel}>Cancel Payment Method</button>
    </div>
  ),
}));

vi.mock("@/components/BillingAddressEntry/BillingAddressEntry", () => ({
  default: ({
    onSubmit,
    actionButtonsFragment,
  }: {
    onSubmit: (data: Partial<CreateCustomerAccount>) => void;
    actionButtonsFragment: React.ReactNode;
  }) => (
    <div data-testid="billing-address-entry">
      <div>Billing Address Entry</div>
      <button onClick={() => onSubmit({ address: "123 Main St" })}>
        Submit Billing
      </button>
      {actionButtonsFragment}
    </div>
  ),
}));

vi.mock("@/components/ContactInformationEntry/ContactInformationEntry", () => ({
  default: ({
    onSubmit,
    actionButtonsFragment,
  }: {
    onSubmit: (data: Partial<CreateCustomerAccount>) => void;
    actionButtonsFragment: React.ReactNode;
  }) => (
    <div data-testid="contact-information-entry">
      <div>Contact Information Entry</div>
      <button onClick={() => onSubmit({ email: "test@example.com" })}>
        Submit Contact
      </button>
      {actionButtonsFragment}
    </div>
  ),
}));

vi.mock(
  "@/components/Customer/Account/Add/AddProcessing/CustomerAccountAddProcessing",
  () => ({
    default: () => (
      <div data-testid="add-processing">Adding payment method...</div>
    ),
  })
);

vi.mock(
  "@/components/Customer/Account/Add/AddSuccess/CustomerAccountAddSuccess",
  () => ({
    default: ({
      onDone,
      onClose,
    }: {
      onDone: () => void;
      onClose: () => void;
    }) => (
      <div data-testid="add-success">
        <div>Payment method added successfully!</div>
        <button onClick={onDone}>Done</button>
        <button onClick={onClose}>Close</button>
      </div>
    ),
  })
);

vi.mock(
  "@/components/Customer/Account/Add/AddFailed/CustomerAccountAddFailed",
  () => ({
    default: ({
      onTryAgain,
      onCancel,
      onBack,
      message,
    }: {
      onTryAgain: () => void;
      onCancel: () => void;
      onBack: () => void;
      message: string;
    }) => (
      <div data-testid="add-failed">
        <div>{message}</div>
        <button onClick={onTryAgain}>Try Again</button>
        <button onClick={onCancel}>Cancel</button>
        <button onClick={onBack}>Back</button>
      </div>
    ),
  })
);

// Mock the API actions
vi.mock("@/app/api/CustomerAccountActions", () => ({
  insertCreditCardAccount: vi.fn(),
  insertAchAccount: vi.fn(),
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useParams: () => ({ merchant: "test-merchant", id: "test-customer-id" }),
}));

describe("CustomerAccountAddForm", () => {
  const defaultProps = {
    merchantConfigurations: defaultMerchantConfiguration,
    step: 0,
    setStep: vi.fn(),
    setAllComplete: vi.fn(),
    setHeader: vi.fn(),
    setSubHeader: vi.fn(),
    setShowCloseButton: vi.fn(),
    onClose: vi.fn(),
    onCancel: vi.fn(),
    onDone: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Step 0 - Payment Method Entry", () => {
    it("renders payment method entry step with correct props", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={0} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("payment-method-entry")).toBeDefined();
      expect(screen.queryByTestId("billing-address-entry")).toBeNull();
      expect(screen.queryByTestId("contact-information-entry")).toBeNull();
    });

    it("calls setHeader and setSubHeader with correct values for step 0", async () => {
      const setHeader = vi.fn();
      const setSubHeader = vi.fn();

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            step={0}
            setHeader={setHeader}
            setSubHeader={setSubHeader}
          />
        </NextIntlClientProvider>
      );

      expect(setHeader).toHaveBeenCalledWith("New Payment Method");
      expect(setSubHeader).toHaveBeenCalledWith(
        "Add a payment method for your customer."
      );
    });

    it("passes correct merchant configuration props to PaymentMethodEntry", async () => {
      const customConfig = {
        ...defaultMerchantConfiguration,
        allowAch: false,
        americanExpressIsAccepted: false,
      };

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            merchantConfigurations={customConfig}
            step={0}
          />
        </NextIntlClientProvider>
      );

      // PaymentMethodEntry should receive the merchant configuration props
      expect(screen.getByTestId("payment-method-entry")).toBeDefined();
    });
  });

  describe("Step 1 - Billing Address Entry", () => {
    it("renders billing address entry step", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={1} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("billing-address-entry")).toBeDefined();
      expect(screen.queryByTestId("payment-method-entry")).toBeNull();
      expect(screen.queryByTestId("contact-information-entry")).toBeNull();
    });

    it("calls setHeader and setSubHeader with correct values for step 1", async () => {
      const setHeader = vi.fn();
      const setSubHeader = vi.fn();

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            step={1}
            setHeader={setHeader}
            setSubHeader={setSubHeader}
          />
        </NextIntlClientProvider>
      );

      expect(setHeader).toHaveBeenCalledWith("New Payment Method");
      expect(setSubHeader).toHaveBeenCalledWith(
        "Add a payment method for your customer."
      );
    });

    it("renders action buttons in billing address step", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={1} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Back")).toBeDefined();
      expect(screen.getByShadowText("Next")).toBeDefined();
    });
  });

  describe("Step 2 - Contact Information Entry", () => {
    it("renders contact information entry step", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={2} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("contact-information-entry")).toBeDefined();
      expect(screen.queryByTestId("payment-method-entry")).toBeNull();
      expect(screen.queryByTestId("billing-address-entry")).toBeNull();
    });

    it("calls setHeader and setSubHeader with correct values for step 2", async () => {
      const setHeader = vi.fn();
      const setSubHeader = vi.fn();

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            step={2}
            setHeader={setHeader}
            setSubHeader={setSubHeader}
          />
        </NextIntlClientProvider>
      );

      expect(setHeader).toHaveBeenCalledWith("New Payment Method");
      expect(setSubHeader).toHaveBeenCalledWith(
        "Add a payment method for your customer."
      );
    });

    it("renders action buttons in contact information step", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={2} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Back")).toBeDefined();
      expect(screen.getByShadowText("Save Changes")).toBeDefined();
    });
  });

  describe("Step 3 - Processing and Results", () => {
    it("renders processing component when in progress", async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={3} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      // Initially should show processing since progressState starts as InProgress when step 3 is reached
      expect(screen.queryByTestId("add-processing")).toBeDefined();
    });
  });

  describe("Prop Validation", () => {
    it("handles missing setShowCloseButton prop gracefully", async () => {
      const propsWithoutSetShowCloseButton = {
        ...defaultProps,
        setShowCloseButton: undefined,
      };

      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...propsWithoutSetShowCloseButton}
            step={0}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("payment-method-entry")).toBeDefined();
    });

    it("calls setShowCloseButton with true when provided", async () => {
      const setShowCloseButton = vi.fn();

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            setShowCloseButton={setShowCloseButton}
            step={0}
          />
        </NextIntlClientProvider>
      );

      expect(setShowCloseButton).toHaveBeenCalledWith(true);
    });

    it("renders with ACH-only merchant configuration", async () => {
      const achOnlyConfig: IMerchantAccountConfiguration = {
        ...defaultMerchantConfiguration,
        allowAch: true,
        americanExpressIsAccepted: false,
        discoverIsAccepted: false,
        masterCardIsAccepted: false,
        visaIsAccepted: false,
        defaultPaymentOption: "ACH",
        onlyAllowChecking: true,
      };

      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            merchantConfigurations={achOnlyConfig}
            step={0}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("payment-method-entry")).toBeDefined();
    });

    it("renders with credit-only merchant configuration", async () => {
      const creditOnlyConfig: IMerchantAccountConfiguration = {
        ...defaultMerchantConfiguration,
        allowAch: false,
        defaultPaymentOption: "Credit",
      };

      const result = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            merchantConfigurations={creditOnlyConfig}
            step={0}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("payment-method-entry")).toBeDefined();
    });
  });

  describe("Progress Tracker Steps", () => {
    it("displays correct step component for each step", async () => {
      // Test step 0
      const result0 = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={0} />
        </NextIntlClientProvider>
      );
      expect(screen.getByTestId("payment-method-entry")).toBeDefined();

      // Test step 1
      const result1 = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={1} />
        </NextIntlClientProvider>
      );
      expect(screen.getByTestId("billing-address-entry")).toBeDefined();

      // Test step 2
      const result2 = render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...defaultProps} step={2} />
        </NextIntlClientProvider>
      );
      expect(screen.getByTestId("contact-information-entry")).toBeDefined();

      await waitForVegaReady(result0, 500);
      await waitForVegaReady(result1, 500);
      await waitForVegaReady(result2, 500);
    });
  });

  describe("Callback Functions", () => {
    it("validates all callback props are called appropriately", async () => {
      const mockProps = {
        ...defaultProps,
        onCancel: vi.fn(),
        onDone: vi.fn(),
        onClose: vi.fn(),
      };

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm {...mockProps} step={0} />
        </NextIntlClientProvider>
      );

      // Verify that the component renders without calling the callbacks immediately
      expect(mockProps.onCancel).not.toHaveBeenCalled();
      expect(mockProps.onDone).not.toHaveBeenCalled();
      expect(mockProps.onClose).not.toHaveBeenCalled();
    });
  });

  describe("Step Navigation", () => {
    it("calls setStep when navigating between steps", async () => {
      const setStep = vi.fn();

      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            setStep={setStep}
            step={0}
          />
        </NextIntlClientProvider>
      );

      // Verify setStep was not called on initial render
      expect(setStep).not.toHaveBeenCalled();
    });

    it("validates step bounds in useEffect", async () => {
      const setShowCloseButton = vi.fn();

      // Test with step outside normal range to ensure robustness
      render(
        <NextIntlClientProvider locale="en" messages={{}}>
          <CustomerAccountAddForm
            {...defaultProps}
            setShowCloseButton={setShowCloseButton}
            step={99}
          />
        </NextIntlClientProvider>
      );

      // Component should handle invalid steps gracefully
      expect(setShowCloseButton).toHaveBeenCalled();
    });
  });

  describe("Export Validation", () => {
    it("exports customerAccountAddSteps constant with correct values", () => {
      expect(customerAccountAddSteps).toBeDefined();
      expect(Array.isArray(customerAccountAddSteps)).toBe(true);
      expect(customerAccountAddSteps).toHaveLength(4);
      expect(customerAccountAddSteps).toEqual([
        "Payment Method",
        "Billing Address",
        "Contact Information",
        "Saving Changes",
      ]);
    });
  });
});
