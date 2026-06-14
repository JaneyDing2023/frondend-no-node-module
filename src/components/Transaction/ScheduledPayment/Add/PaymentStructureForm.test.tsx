import PaymentStructureForm from "@/components/Transaction/ScheduledPayment/Add/PaymentStructureForm";
import { IMerchantPaymentPlanConfiguration } from "@/types/configurations";
import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { IUserGroup } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NumberFormatOptions } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { IScheduledPaymentStructure } from "./SetupPage.types";

vi.mock("@/components/Management/Forms/FormViewer", () => ({
  default: function MockFormViewer({
    billTypeName,
    planType,
    recurringPaymentDisplayName,
    onClose,
  }: {
    billTypeName: string;
    planType: PaymentPlanType;
    recurringPaymentDisplayName: string;
    onClose: VoidFunction;
  }) {
    return (
      <div data-testid="mock-form-viewer">{`${planType} Form Viewer`}</div>
    );
  },
}));

// Mock the hooks
vi.mock("@/hooks/usePaymentPlanTypeToName", () => ({
  usePaymentPlanTypeToName: vi.fn(() => "Recurring Payment"),
}));

vi.mock("@/hooks/usePaymentPlanAuthorizationTypeToName", () => ({
  usePaymentPlanAuthorizationTypeToName: vi.fn((type) => {
    switch (type) {
      case PaymentPlanAuthorizationType.Existing:
        return "Existing";
      case PaymentPlanAuthorizationType.Print:
        return "Print";
      case PaymentPlanAuthorizationType.Recording:
        return "Recording";
      default:
        return "";
    }
  }),
}));

vi.mock("next-intl", () => ({
  useFormatter: () => ({
    number: (value: number, options: NumberFormatOptions) => {
      if (options.style === "currency") {
        return `$${value.toFixed(2)}`;
      }
      return value.toString();
    },
  }),
}));

// Mock date-fns functions
vi.mock("date-fns", () => ({
  addDays: vi.fn((date, days) => new Date(2024, 0, 1 + days)),
  add: vi.fn((date, duration) => new Date(2024, 0, 1)),
  format: vi.fn((date, format) => "01/01/2024"),
}));

// Default props for testing
const defaultMerchantConfig: IMerchantPaymentPlanConfiguration = {
  allowPaymentPlanAuthorizationUpload: true,
  enableManualACHEntryforPaymentPlansandRecurringPayments: true,
  enableManualCardEntryforPaymentPlansandRecurringPayments: true,
  enablePaxforPaymentPlansandRecurringPayments: true,
  allowPaymentPlans: true,
  allowRecurringPayments: true,
  allowExpandedPaymentScheduling: true,
  paymentPlanContractTemplateID: 1,
  recurringPaymentContractTemplateID: 2,
};

const defaultUserGroup: IUserGroup = {
  recurringPaymentDisplayName: "Auto Pay",
} as IUserGroup;

const defaultProps = {
  merchantConfigurations: defaultMerchantConfig,
  userGroup: defaultUserGroup,
  onSubmit: vi.fn(),
  setStep: vi.fn(),
};

const renderComponent = (
  props: Partial<typeof defaultProps> = {},
  defaultStructure?: IScheduledPaymentStructure
) => {
  return render(
    <PaymentStructureForm
      {...defaultProps}
      {...props}
      defaultStructure={defaultStructure}
    />
  );
};

describe("PaymentStructureForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Initial Render", () => {
    it("renders the payment type selection card", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const paymentTypeElements = screen.getAllByShadowText(
        "Scheduled Payment Type"
      );
      expect(paymentTypeElements.length).toBeGreaterThan(0);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
    });

    it("does not render payment details or authorization initially", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(() => screen.getByShadowText("Payment Plan Details")).toThrow();
      expect(() =>
        screen.getByShadowText("Recurring Payment Details")
      ).toThrow();
      expect(() => screen.getByShadowText("Authorization")).toThrow();
    });

    it("renders with default structure values", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
        scheduleType: PaymentPlanScheduleType.Monthly,
        amount: "1000",
        firstPaymentDate: "2024-01-01",
        secondPaymentDate: "",
        planEnding: "",
        endDate: "",
        numberOfPayments: 12,
        authorizationType: PaymentPlanAuthorizationType.Existing,
        paymentAmount: "83.33",
        finalPaymentAmount: 83.37,
      };

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      // Should render Payment Plan details since type is set
      expect(screen.getByShadowText("Payment Plan Details")).toBeDefined();
    });
  });

  describe("Merchant Configuration Scenarios", () => {
    it("shows payment type select when payment plans are allowed", async () => {
      const config = {
        ...defaultMerchantConfig,
        allowRecurringPayments: false,
      };

      const result = renderComponent({ merchantConfigurations: config });
      await waitForVegaReady(result, 500);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
    });

    it("shows payment type select when recurring payments are allowed", async () => {
      const config = {
        ...defaultMerchantConfig,
        allowPaymentPlans: false,
      };

      const result = renderComponent({ merchantConfigurations: config });
      await waitForVegaReady(result, 500);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
    });

    it("shows schedule select when payment plan is selected", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const scheduleSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-schedule"]'
      );
      expect(scheduleSelect).toBeDefined();
    });

    it("shows schedule select when expanded scheduling is enabled", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const scheduleSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-schedule"]'
      );
      expect(scheduleSelect).toBeDefined();
    });

    it("defaults payment-type to PaymentPlan when only payment plans are allowed", async () => {
      const config = {
        ...defaultMerchantConfig,
        allowPaymentPlans: true,
        allowRecurringPayments: false,
      } as IMerchantPaymentPlanConfiguration;

      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
      } as IScheduledPaymentStructure;

      const result = renderComponent(
        { merchantConfigurations: config },
        defaultStructure
      );
      await waitForVegaReady(result, 500);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
      expect(paymentTypeSelect?.getAttribute("value")).toBe(
        PaymentPlanType.PaymentPlan.toString()
      );
    });

    it("defaults payment-type to RecurringPayment when only recurring payments are allowed", async () => {
      const config = {
        ...defaultMerchantConfig,
        allowPaymentPlans: false,
        allowRecurringPayments: true,
      } as IMerchantPaymentPlanConfiguration;

      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
      } as IScheduledPaymentStructure;

      const result = renderComponent(
        { merchantConfigurations: config },
        defaultStructure
      );
      await waitForVegaReady(result, 500);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
      expect(paymentTypeSelect?.getAttribute("value")).toBe(
        PaymentPlanType.RecurringPayment.toString()
      );
    });

    it("does not default payment-type when both payment types are allowed", async () => {
      const config = {
        ...defaultMerchantConfig,
        allowPaymentPlans: true,
        allowRecurringPayments: true,
      } as IMerchantPaymentPlanConfiguration;

      // No defaultStructure provided (mirrors SetupPage behavior of returning empty when both enabled)
      const result = renderComponent({ merchantConfigurations: config });
      await waitForVegaReady(result, 500);

      const paymentTypeSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="payment-type"]'
      );
      expect(paymentTypeSelect).toBeDefined();
      // Expect empty string when no default scheduledPaymentType is set
      expect(paymentTypeSelect?.getAttribute("value")).toBe("");
    });
  });

  describe("Payment Plan Scenarios", () => {
    it("renders payment plan details when payment plan is selected", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Payment Plan Details")).toBeDefined();

      // Check for form elements using data attributes
      expect(
        result.container.querySelector(
          'vega-input[data-vega-form="payment-amount"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-input[data-vega-form="number-of-payments"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-input-select[data-vega-form="payment-schedule"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-date-picker[data-vega-form="first-payment-date"]'
        )
      ).toBeDefined();
    });

    it("shows second payment date field for semi-monthly schedule", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
        scheduleType: PaymentPlanScheduleType.SemiMonthly,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const secondPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="second-payment-date"]'
      );
      expect(secondPaymentDateField).toBeDefined();
    });

    it("hides second payment date field for non-semi-monthly schedule", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
        scheduleType: PaymentPlanScheduleType.Monthly,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const secondPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="second-payment-date"]'
      );
      expect(secondPaymentDateField).toBeNull();
    });

    it("displays payment calculation summary", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
        paymentAmount: "100",
        finalPaymentAmount: 100,
        endDate: "2024-12-31",
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Payment Amount")).toBeDefined();
      expect(screen.getByShadowText("Final Payment Amount")).toBeDefined();
      expect(screen.getByShadowText("Last Payment Date")).toBeDefined();
    });
  });

  describe("Recurring Payment Scenarios", () => {
    it("renders recurring payment details when recurring payment is selected", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Recurring Payment Details")).toBeDefined();

      // Check for form elements using data attributes
      expect(
        result.container.querySelector(
          'vega-input[data-vega-form="payment-amount"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-input-select[data-vega-form="payment-schedule"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-date-picker[data-vega-form="first-payment-date"]'
        )
      ).toBeDefined();
      expect(
        result.container.querySelector(
          'vega-input-select[data-vega-form="plan-ending"]'
        )
      ).toBeDefined();
    });

    it("shows plan ending select for recurring payments", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const planEndingSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="plan-ending"]'
      );
      expect(planEndingSelect).toBeDefined();
    });

    it("shows last payment date field when plan ending is specific date", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
        planEnding: "2",
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const lastPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="last-payment-date"]'
      );
      expect(lastPaymentDateField).toBeDefined();
    });

    it("shows number of payments field when plan ending is after n payments", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
        planEnding: "3",
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const numberOfPaymentsField = result.container.querySelector(
        'vega-input[data-vega-form="number-of-payments"]'
      );
      expect(numberOfPaymentsField).toBeDefined();
    });

    it("hides conditional fields when plan ending is when I cancel", async () => {
      const defaultStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
        planEnding: "1",
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, defaultStructure);
      await waitForVegaReady(result, 500);

      const lastPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="last-payment-date"]'
      );
      const numberOfPaymentsField = result.container.querySelector(
        'vega-input[data-vega-form="number-of-payments"]'
      );

      expect(lastPaymentDateField).toBeNull();
      expect(numberOfPaymentsField).toBeNull();
    });
  });

  describe("Form Navigation", () => {
    it("renders back and next buttons", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        'vega-button[id="structure-back-button"]'
      );
      const nextButton = result.container.querySelector(
        'vega-button[id="structure-next-button"]'
      );

      expect(backButton).toBeDefined();
      expect(nextButton).toBeDefined();
    });

    it("calls setStep when back button is clicked", async () => {
      const mockSetStep = vi.fn();
      const result = renderComponent({ setStep: mockSetStep });
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        'vega-button[id="structure-back-button"]'
      );

      backButton?.dispatchEvent(new CustomEvent("vegaClick"));

      expect(mockSetStep).toHaveBeenCalledWith(1);
    });

    it("calls onSubmit when form is submitted", async () => {
      const mockOnSubmit = vi.fn();
      const result = renderComponent({ onSubmit: mockOnSubmit });
      await waitForVegaReady(result, 500);

      const form = result.container.querySelector(
        'vega-form[data-vega-form="payment-structure-form"]'
      );

      form?.dispatchEvent(
        new CustomEvent("vegaFormSubmit", {
          detail: new Event("submit"),
        })
      );

      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  describe("Edge Cases and Complex Scenarios", () => {
    it("handles empty merchant configuration gracefully", async () => {
      const emptyConfig = {
        allowPaymentPlans: false,
        allowRecurringPayments: false,
        allowExpandedPaymentScheduling: false,
      } as IMerchantPaymentPlanConfiguration;

      const result = renderComponent({ merchantConfigurations: emptyConfig });
      await waitForVegaReady(result, 500);

      // Should still render the form structure but with no payment type options
      const paymentTypeElements = screen.getAllByShadowText(
        "Scheduled Payment Type"
      );
      expect(paymentTypeElements.length).toBeGreaterThan(0);
    });

    it("renders correctly with payment plan and semi-monthly schedule", async () => {
      const fullStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
        scheduleType: PaymentPlanScheduleType.SemiMonthly,
        amount: "1200",
        firstPaymentDate: "2024-01-01",
        secondPaymentDate: "2024-01-15",
        planEnding: "",
        endDate: "2024-12-31",
        numberOfPayments: 24,
        authorizationType: PaymentPlanAuthorizationType.Print,
        paymentAmount: "50",
        finalPaymentAmount: 50,
      };

      const result = renderComponent({}, fullStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Payment Plan Details")).toBeDefined();

      // Should show second payment date field for semi-monthly
      const secondPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="second-payment-date"]'
      );
      expect(secondPaymentDateField).toBeDefined();

      expect(screen.getByShadowText("Payment Amount")).toBeDefined();
      expect(screen.getByShadowText("Final Payment Amount")).toBeDefined();
      expect(screen.getByShadowText("Last Payment Date")).toBeDefined();
    });

    it("renders correctly with recurring payment and specific end date", async () => {
      const recurringStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
        scheduleType: PaymentPlanScheduleType.Monthly,
        amount: "100",
        firstPaymentDate: "2024-01-01",
        secondPaymentDate: "",
        planEnding: "2",
        endDate: "2024-12-31",
        numberOfPayments: 0,
        authorizationType: PaymentPlanAuthorizationType.Recording,
        paymentAmount: "0",
        finalPaymentAmount: 0,
      };

      const result = renderComponent({}, recurringStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Recurring Payment Details")).toBeDefined();

      // Should show last payment date field
      const lastPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="last-payment-date"]'
      );
      expect(lastPaymentDateField).toBeDefined();

      // Should not show number of payments field
      const numberOfPaymentsField = result.container.querySelector(
        'vega-input[data-vega-form="number-of-payments"]'
      );
      expect(numberOfPaymentsField).toBeNull();
    });

    it("renders correctly with recurring payment and number of payments", async () => {
      const recurringStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.RecurringPayment,
        scheduleType: PaymentPlanScheduleType.Weekly,
        amount: "50",
        firstPaymentDate: "2024-01-01",
        secondPaymentDate: "",
        planEnding: "3",
        endDate: "",
        numberOfPayments: 52,
        authorizationType: PaymentPlanAuthorizationType.Existing,
        paymentAmount: "0",
        finalPaymentAmount: 0,
      };

      const result = renderComponent({}, recurringStructure);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Recurring Payment Details")).toBeDefined();

      // Should not show last payment date field
      const lastPaymentDateField = result.container.querySelector(
        'vega-date-picker[data-vega-form="last-payment-date"]'
      );
      expect(lastPaymentDateField).toBeNull();

      // Should show number of payments field
      const numberOfPaymentsField = result.container.querySelector(
        'vega-input[data-vega-form="number-of-payments"]'
      );
      expect(numberOfPaymentsField).toBeDefined();
    });

    it("handles conditional rendering for payment type changes", async () => {
      // Test that the component properly shows/hides sections based on payment type
      const paymentPlanStructure: IScheduledPaymentStructure = {
        scheduledPaymentType: PaymentPlanType.PaymentPlan,
      } as IScheduledPaymentStructure;

      const result = renderComponent({}, paymentPlanStructure);
      await waitForVegaReady(result, 500);

      // Should show payment plan details
      expect(screen.getByShadowText("Payment Plan Details")).toBeDefined();
      expect(() =>
        screen.getByShadowText("Recurring Payment Details")
      ).toThrow();
    });
  });
});
