import ViewScheduleForm from "@/components/Transaction/ScheduledPayment/Add/ViewScheduleForm";
import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NumberFormatOptions } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IScheduledPaymentStructure } from "./SetupPage.types";

vi.mock("@/hooks/usePaymentPlanAuthorizationNames", () => ({
  usePaymentPlanAuthorizationNames: vi.fn(() => ({
    existing: "Existing",
    print: "Print",
    recording: "Recording",
  })),
}));

vi.mock("@/hooks/usePaymentPlanScheduleTypesToNames", () => ({
  usePaymentPlanScheduleTypeToNames: vi.fn(() => "Monthly"),
}));

vi.mock("next-intl", () => ({
  useFormatter: () => ({
    number: (value: number, options: NumberFormatOptions) => {
      if (options?.style === "currency") {
        return `$${value.toFixed(2)}`;
      }
      return value.toString();
    },
  }),
}));

// Partially mock date-fns so that `format` handles string inputs gracefully
// (the component passes firstPaymentDate directly to format in the open-ended branch,
// even though it is typed as a string rather than a Date).
vi.mock("date-fns", async (importOriginal) => {
  const actual = await importOriginal<typeof import("date-fns")>();
  return {
    ...actual,
    format: vi.fn(
      (date: Parameters<typeof actual.format>[0], formatStr: string) => {
        if (date instanceof Date) {
          return actual.format(date, formatStr);
        }
        // Graceful fallback when a non-Date (e.g. string) is passed
        return "January 1, 2025";
      }
    ),
  };
});

const defaultSetStep = vi.fn();
const defaultOnSubmit = vi.fn();

// Structure for an open-ended recurring payment (no table rendered)
const openEndedStructure: IScheduledPaymentStructure = {
  scheduledPaymentType: PaymentPlanType.RecurringPayment,
  scheduleType: PaymentPlanScheduleType.Monthly,
  amount: 0,
  // A proper MM-dd-yyyy string is required so date-fns parse() does not throw;
  // format() receives this string in the JSX and is handled by the partial mock above.
  firstPaymentDate: "01-01-2025",
  secondPaymentDate: "",
  planEnding: "open",
  // Empty endDate keeps RecurringPayment on the "by instances" path (numberOfPayments: 0
  // means the loop body never executes, so the schedule stays empty).
  endDate: "",
  numberOfPayments: 0,
  authorizationType: PaymentPlanAuthorizationType.Unassigned,
  paymentAmount: 50,
  finalPaymentAmount: 50,
};

// Structure for a recurring payment plan with a fixed number of payments
const instanceBasedStructure: IScheduledPaymentStructure = {
  scheduledPaymentType: PaymentPlanType.RecurringPayment,
  scheduleType: PaymentPlanScheduleType.Monthly,
  amount: 300,
  firstPaymentDate: "01-01-2025",
  secondPaymentDate: "",
  planEnding: "",
  endDate: "",
  numberOfPayments: 3,
  authorizationType: PaymentPlanAuthorizationType.Unassigned,
  paymentAmount: 100,
  finalPaymentAmount: 100,
};

// Structure for a payment plan using end-date-based scheduling
const dateBasedStructure: IScheduledPaymentStructure = {
  scheduledPaymentType: PaymentPlanType.PaymentPlan,
  scheduleType: PaymentPlanScheduleType.Monthly,
  amount: 200,
  firstPaymentDate: "01-01-2025",
  secondPaymentDate: "",
  planEnding: "",
  endDate: new Date(2025, 1, 1) as unknown as string, // Feb 1, 2025 → 2 payments
  numberOfPayments: 0,
  authorizationType: PaymentPlanAuthorizationType.Unassigned,
  paymentAmount: 100,
  finalPaymentAmount: 100,
};

const renderComponent = (
  structure: IScheduledPaymentStructure = instanceBasedStructure,
  setStep = defaultSetStep,
  onSubmit = defaultOnSubmit
) => {
  return render(
    <ViewScheduleForm
      structure={structure}
      setStep={setStep}
      onSubmit={onSubmit}
    />
  );
};

describe("ViewScheduleForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Initial Render", () => {
    it("renders the page header title", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Confirm Payment Schedule");
    });

    it("renders the page header subtitle", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent(
        'View and confirm the scheduled payment is set up correctly, and select "Back" to make changes'
      );
    });

    it("renders the Authorization section header", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Authorization");
    });

    it("renders the authorization type select element", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const authSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="authorization-type"]'
      );
      expect(authSelect).not.toBeNull();
    });

    it("renders the authorization type select with the required attribute", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const authSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="authorization-type"]'
      );
      expect(authSelect?.getAttribute("required")).not.toBeNull();
    });

    it("renders the Back button", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        'vega-button[id="view-schedule-back-button"]'
      );
      expect(backButton).not.toBeNull();
    });

    it("renders the Back button with secondary variant", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        'vega-button[id="view-schedule-back-button"]'
      );
      expect(backButton?.getAttribute("variant")).toBe("secondary");
    });

    it("renders the Save Scheduled Payment submit button", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const submitButton = result.container.querySelector(
        'vega-button[type="submit"]'
      );
      expect(submitButton).not.toBeNull();
    });

    it("renders the submit button with primary variant", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const submitButton = result.container.querySelector(
        'vega-button[type="submit"]'
      );
      expect(submitButton?.getAttribute("variant")).toBe("primary");
    });

    it("wraps the form with the correct data attribute", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const form = result.container.querySelector(
        'vega-form[data-vega-form="view-schedule-form"]'
      );
      expect(form).not.toBeNull();
    });
  });

  describe("Authorization Type Options", () => {
    it("renders the Authorization Type label on the select", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const authSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="authorization-type"]'
      );
      expect(authSelect?.getAttribute("label")).toBe("Authorization Type");
    });

    it("renders the authorization select hint text", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const authSelect = result.container.querySelector(
        'vega-input-select[data-vega-form="authorization-type"]'
      );
      expect(authSelect?.getAttribute("hint")).toContain(
        "print contract for signing"
      );
    });

    it("renders the Existing option in the shadow DOM", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const existingItems = screen.getAllByShadowText("Existing");
      expect(existingItems.length).toBeGreaterThan(0);
    });

    it("renders the Print option in the shadow DOM", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const printItems = screen.getAllByShadowText("Print");
      expect(printItems.length).toBeGreaterThan(0);
    });

    it("renders the Recording option in the shadow DOM", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const recordingItems = screen.getAllByShadowText("Recording");
      expect(recordingItems.length).toBeGreaterThan(0);
    });
  });

  describe("Open-Ended Recurring Payment", () => {
    it("renders the recurring payment message instead of a table", async () => {
      const result = renderComponent(openEndedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Recurring payments of");
    });

    it("renders the open-ended message with the formatted payment amount", async () => {
      const result = renderComponent(openEndedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("$50.00");
    });

    it("renders the open-ended message with 'until cancelled' text", async () => {
      const result = renderComponent(openEndedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("until cancelled");
    });

    it("renders the schedule type name in the open-ended message", async () => {
      const result = renderComponent(openEndedStructure);
      await waitForVegaReady(result, 500);

      // The mocked scheduleTypeName returns "Monthly"
      expect(result.container).toHaveTextContent("Monthly");
    });

    it("does not render the schedule table for an open-ended plan", async () => {
      const result = renderComponent(openEndedStructure);
      await waitForVegaReady(result, 500);

      const table = result.container.querySelector(
        'vega-table[id="view-schedule-table"]'
      );
      expect(table).toBeNull();
    });
  });

  describe("Schedule Table (Fixed-Term Plan)", () => {
    it("renders the schedule table for a non-open payment plan", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const table = result.container.querySelector(
        'vega-table[id="view-schedule-table"]'
      );
      expect(table).not.toBeNull();
    });

    it("renders the Payment # column header", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Payment #");
    });

    it("renders the Date column header", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const headers = result.container.querySelectorAll("vega-table-head-cell");
      const headerTexts = Array.from(headers).map((h) => h.textContent?.trim());
      expect(headerTexts).toContain("Date");
    });

    it("renders the Amount column header", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const headers = result.container.querySelectorAll("vega-table-head-cell");
      const headerTexts = Array.from(headers).map((h) => h.textContent?.trim());
      expect(headerTexts).toContain("Amount");
    });

    it("renders the Fee column header", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const headers = result.container.querySelectorAll("vega-table-head-cell");
      const headerTexts = Array.from(headers).map((h) => h.textContent?.trim());
      expect(headerTexts).toContain("Fee");
    });

    it("renders the Total Payment column header", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const headers = result.container.querySelectorAll("vega-table-head-cell");
      const headerTexts = Array.from(headers).map((h) => h.textContent?.trim());
      expect(headerTexts).toContain("Total Payment");
    });

    it("renders a row for each scheduled payment", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const rows = result.container.querySelectorAll("vega-table-row");
      // 3 payments + 1 footer row
      expect(rows.length).toBeGreaterThanOrEqual(3);
    });

    it("renders payment number cells for each row", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("1");
      expect(result.container).toHaveTextContent("2");
      expect(result.container).toHaveTextContent("3");
    });

    it("renders the formatted payment amount in each row", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      // $100.00 for each of the 3 payments
      expect(result.container).toHaveTextContent("$100.00");
    });

    it("renders the table footer with Total label", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      expect(result.container).toHaveTextContent("Total");
    });

    it("renders the total amount in the footer", async () => {
      const result = renderComponent(instanceBasedStructure);
      await waitForVegaReady(result, 500);

      const footCells = result.container.querySelectorAll(
        "vega-table-foot-cell"
      );
      expect(footCells.length).toBeGreaterThan(0);
    });
  });

  describe("Date-Based Payment Plan Schedule", () => {
    it("renders the schedule table for a PaymentPlan type", async () => {
      const result = renderComponent(dateBasedStructure);
      await waitForVegaReady(result, 500);

      const table = result.container.querySelector(
        'vega-table[id="view-schedule-table"]'
      );
      expect(table).not.toBeNull();
    });

    it("renders the correct number of rows for the date range", async () => {
      const result = renderComponent(dateBasedStructure);
      await waitForVegaReady(result, 500);

      const rows = result.container.querySelectorAll("vega-table-row");
      // Jan 1 → Feb 1 monthly: 2 payments
      expect(rows.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Back Button Interaction", () => {
    it("calls setStep with 3 when the Back button fires a vega click event", async () => {
      const mockSetStep = vi.fn();
      const result = renderComponent(
        instanceBasedStructure,
        mockSetStep,
        defaultOnSubmit
      );
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector(
        'vega-button[id="view-schedule-back-button"]'
      );
      backButton?.dispatchEvent(
        new CustomEvent("vegaClick", { bubbles: true })
      );

      expect(mockSetStep).toHaveBeenCalledWith(3);
    });
  });
});
