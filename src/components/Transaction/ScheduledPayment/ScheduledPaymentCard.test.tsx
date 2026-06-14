import ScheduledPaymentCard from "@/components/Transaction/ScheduledPayment/ScheduledPaymentCard";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { SimpleScheduledPayment } from "@/types/ScheduledPayment.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("ScheduledPaymentCard", () => {
  const mockScheduledPayment: SimpleScheduledPayment = {
    id: 12345,
    status: "Active",
    amount: 150.5,
    amountCollected: 50.25,
    billTypeName: "Utility Bill",
    createdDate: "2025-10-15T10:30:00Z",
    scheduleType: PaymentPlanScheduleType.Monthly,
    planType: 1,
    payorFirstName: "John",
    payorLastName: "Doe",
    id1: "INV-001",
    identifier1Label: "Invoice Number",
    id2: "ACC-123",
    identifier2Label: "Account Number",
    id3: "REF-456",
    identifier3Label: "Reference ID",
    id4: "LOC-789",
    identifier4Label: "Location",
  };

  const renderWithProvider = (component: React.ReactElement) => {
    return render(
      <NextIntlClientProvider locale="en">{component}</NextIntlClientProvider>
    );
  };

  it("renders the component with all required data", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    // Check for status chip
    expect(screen.getByShadowText("Active")).toBeInTheDocument();

    // Check for bill type name
    expect(screen.getByShadowText("Utility Bill")).toBeInTheDocument();

    // Check for ID
    expect(screen.getByShadowText("12345")).toBeInTheDocument();
  });

  it("displays the correct status with appropriate color for Active status", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    const statusChip = result.container.querySelector("vega-chip");
    expect(statusChip).toHaveAttribute("bg-color", "bg-accent1-secondary");
    expect(statusChip).toHaveAttribute("text", "Active");
  });

  it("displays the correct status with appropriate color for Stopped status", async () => {
    const stoppedPayment = {
      ...mockScheduledPayment,
      status: "Stopped",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={stoppedPayment} />
    );

    await waitForVegaReady(result, 500);

    const statusChip = result.container.querySelector("vega-chip");
    expect(statusChip).toHaveAttribute("bg-color", "bg-danger-tertiary-hover");
    expect(statusChip).toHaveAttribute("text", "Stopped");
  });

  it("displays the correct status with appropriate color for Completed status", async () => {
    const completedPayment = {
      ...mockScheduledPayment,
      status: "Completed",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={completedPayment} />
    );

    await waitForVegaReady(result, 500);

    const statusChip = result.container.querySelector("vega-chip");
    expect(statusChip).toHaveAttribute("bg-color", "bg-accent2-tertiary");
    expect(statusChip).toHaveAttribute("text", "Completed");
  });

  it("displays formatted amounts correctly", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Plan Amount:")).toBeInTheDocument();
    expect(screen.getByShadowText("$150.50")).toBeInTheDocument();
    expect(screen.getByShadowText("Amount Collected:")).toBeInTheDocument();
    expect(screen.getByShadowText("$50.25")).toBeInTheDocument();
  });

  it("displays formatted created date", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Created on 10-15-2025")).toBeInTheDocument();
  });

  it("displays payor name correctly", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("John Doe")).toBeInTheDocument();
  });

  it('displays "N/A" when payor name is missing', async () => {
    const paymentWithoutPayor = {
      ...mockScheduledPayment,
      payorFirstName: "",
      payorLastName: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithoutPayor} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("N/A")).toBeInTheDocument();
  });

  it("displays only first name when last name is missing", async () => {
    const paymentWithFirstNameOnly = {
      ...mockScheduledPayment,
      payorFirstName: "Jane",
      payorLastName: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithFirstNameOnly} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Jane")).toBeInTheDocument();
  });

  it("displays only last name when first name is missing", async () => {
    const paymentWithLastNameOnly = {
      ...mockScheduledPayment,
      payorFirstName: "",
      payorLastName: "Smith",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithLastNameOnly} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Smith")).toBeInTheDocument();
  });

  it("displays schedule type correctly for Monthly", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Monthly")).toBeInTheDocument();
  });

  it("displays schedule type correctly for Weekly", async () => {
    const weeklyPayment = {
      ...mockScheduledPayment,
      scheduleType: PaymentPlanScheduleType.Weekly,
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={weeklyPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Weekly")).toBeInTheDocument();
  });

  it("displays schedule type correctly for BiWeekly", async () => {
    const biWeeklyPayment = {
      ...mockScheduledPayment,
      scheduleType: PaymentPlanScheduleType.BiWeekly,
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={biWeeklyPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Bi-Weekly")).toBeInTheDocument();
  });

  it("displays schedule type correctly for Annually", async () => {
    const annuallyPayment = {
      ...mockScheduledPayment,
      scheduleType: PaymentPlanScheduleType.Annually,
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={annuallyPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Annually")).toBeInTheDocument();
  });

  it("displays all four identifiers when provided", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    // Check identifier 1
    expect(screen.getByShadowText("Invoice Number")).toBeInTheDocument();
    expect(screen.getByShadowText("INV-001")).toBeInTheDocument();

    // Check identifier 2
    expect(screen.getByShadowText("Account Number")).toBeInTheDocument();
    expect(screen.getByShadowText("ACC-123")).toBeInTheDocument();

    // Check identifier 3
    expect(screen.getByShadowText("Reference ID")).toBeInTheDocument();
    expect(screen.getByShadowText("REF-456")).toBeInTheDocument();

    // Check identifier 4
    expect(screen.getByShadowText("Location")).toBeInTheDocument();
    expect(screen.getByShadowText("LOC-789")).toBeInTheDocument();
  });

  it("displays default label ID1 when identifier1Label is null", async () => {
    const paymentWithoutLabel = {
      ...mockScheduledPayment,
      identifier1Label: null as unknown as string,
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithoutLabel} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("ID1")).toBeInTheDocument();
    expect(screen.getByShadowText("INV-001")).toBeInTheDocument();
  });

  it("only displays identifier 1 when other identifiers have no labels", async () => {
    const paymentWithOneIdentifier = {
      ...mockScheduledPayment,
      identifier2Label: "",
      identifier3Label: "",
      identifier4Label: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithOneIdentifier} />
    );

    await waitForVegaReady(result, 500);

    // Identifier 1 should be displayed
    expect(screen.getByShadowText("Invoice Number")).toBeInTheDocument();
    expect(screen.getByShadowText("INV-001")).toBeInTheDocument();

    // Other identifiers should not be displayed
    expect(screen.queryByShadowText("Account Number")).not.toBeInTheDocument();
    expect(screen.queryByShadowText("Reference ID")).not.toBeInTheDocument();
    expect(screen.queryByShadowText("Location")).not.toBeInTheDocument();
  });

  it("only displays the amount collected when type is RecurringPaymentBillLookup", async () => {
    const paymentWithOneIdentifier = {
      ...mockScheduledPayment,
      planType: PaymentPlanType.RecurringPaymentBillLookup,
      identifier2Label: "",
      identifier3Label: "",
      identifier4Label: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithOneIdentifier} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Amount Collected:")).toBeInTheDocument();
    expect(screen.queryByShadowText("Plan Amount:")).not.toBeInTheDocument();
  });

  it("displays identifier 1 and 2 but not 3 and 4 when only first two have labels", async () => {
    const paymentWithTwoIdentifiers = {
      ...mockScheduledPayment,
      identifier3Label: "",
      identifier4Label: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={paymentWithTwoIdentifiers} />
    );

    await waitForVegaReady(result, 500);

    // Identifiers 1 and 2 should be displayed
    expect(screen.getByShadowText("Invoice Number")).toBeInTheDocument();
    expect(screen.getByShadowText("INV-001")).toBeInTheDocument();
    expect(screen.getByShadowText("Account Number")).toBeInTheDocument();
    expect(screen.getByShadowText("ACC-123")).toBeInTheDocument();

    // Identifiers 3 and 4 should not be displayed
    expect(screen.queryByShadowText("Reference ID")).not.toBeInTheDocument();
    expect(screen.queryByShadowText("Location")).not.toBeInTheDocument();
  });

  it("renders the detail button", async () => {
    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={mockScheduledPayment} />
    );

    await waitForVegaReady(result, 500);

    const detailButton = result.container.querySelector("vega-button-circle");
    expect(detailButton).not.toBeNull();
  });

  it("renders with minimal data", async () => {
    const minimalPayment: SimpleScheduledPayment = {
      id: 1,
      status: "Active",
      amount: 100,
      amountCollected: 0,
      billTypeName: "Test Bill",
      createdDate: "2025-01-01T00:00:00Z",
      scheduleType: PaymentPlanScheduleType.Unassigned,
      planType: 2,
      payorFirstName: "",
      payorLastName: "",
      id1: "ID1",
      identifier1Label: "",
      id2: "",
      identifier2Label: "",
      id3: "",
      identifier3Label: "",
      id4: "",
      identifier4Label: "",
    };

    const result = renderWithProvider(
      <ScheduledPaymentCard scheduledPayment={minimalPayment} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Active")).toBeInTheDocument();
    expect(screen.getByShadowText("Test Bill")).toBeInTheDocument();
    expect(screen.getByShadowText("$100.00")).toBeInTheDocument();
    expect(screen.getByShadowText("N/A")).toBeInTheDocument();
    expect(screen.getByShadowText("Unassigned")).toBeInTheDocument();
  });
});
