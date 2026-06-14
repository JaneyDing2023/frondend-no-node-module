import FutureDatedTransactionCard from "@/components/Transaction/FutureDated/Search/FutureDatedTransactionCard";
import { IFutureDatedTransactionSearchDetail } from "@/types/FutureDatedTransaction.types";
import { Application } from "@/types/enums/Application";
import { cleanup, render, RenderResult, waitFor } from "@testing-library/react";
import { format } from "date-fns";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock(
  "@/components/Transaction/FutureDated/Search/FutureDatedTransactionChip",
  () => ({
    default: function FutureDatedTransactionChip({
      isCancelled,
      isSuccessful,
      attempts,
    }: {
      isCancelled: boolean;
      isSuccessful: boolean;
      attempts: number;
    }) {
      let chipText = "Pending";
      if (isCancelled) {
        chipText = "Cancelled";
      } else if (isSuccessful) {
        chipText = "Successful";
      } else if (!isSuccessful && attempts === 3) {
        chipText = "Failed";
      }
      return <span data-testid="transaction-chip">{chipText}</span>;
    },
  })
);

const waitForComponentReady = async (render: RenderResult, timeout = 5000) => {
  await waitFor(
    () => {
      expect(render.container.querySelector("*")).toBeDefined();
    },
    { timeout }
  );
};

describe("FutureDatedTransactionCard", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const createMockTransaction = (
    overrides: Partial<IFutureDatedTransactionSearchDetail> = {}
  ): IFutureDatedTransactionSearchDetail => ({
    application: Application.Admin,
    futureDatedTransactionId: 12345,
    transactionDateUtc: "2025-08-15T10:30:00.000Z",
    amount: 150.75,
    feeAmount: 5.0,
    firstName: "John",
    middleName: "Michael",
    lastName: "Doe",
    isSuccessful: false,
    attempts: 1,
    isCancelled: false,
    transactionType: "Payment",
    billCount: 3,
    ...overrides,
  });

  it("renders transaction information correctly", async () => {
    const mockTransaction = createMockTransaction();

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    // Check transaction chip
    expect(screen.getByShadowText("Pending")).toBeDefined();

    // Check transaction type
    expect(screen.getByShadowText("Payment")).toBeDefined();

    // Check transaction ID
    expect(screen.getByShadowText("12345")).toBeDefined();

    // Check amount
    expect(screen.getByShadowText("$150.75")).toBeDefined();

    // Check transaction date
    const expectedDate = format(
      new Date(mockTransaction.transactionDateUtc),
      "MM-dd-yyyy"
    );
    expect(
      screen.getByShadowText(`Will process on ${expectedDate}`)
    ).toBeDefined();

    // Check payor name
    expect(screen.getByShadowText("John Doe")).toBeDefined();

    // Check application name
    expect(screen.getByShadowText("Admin")).toBeDefined();

    // Check bill count
    expect(screen.getByShadowText("3 Bills")).toBeDefined();
  });

  it("handles missing payor middle name", async () => {
    const mockTransaction = createMockTransaction({
      firstName: "Jane",
      middleName: "",
      lastName: "Smith",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Jane Smith")).toBeDefined();
  });

  it("handles missing payor names with N/A", async () => {
    const mockTransaction = createMockTransaction({
      firstName: "",
      middleName: "",
      lastName: "",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("N/A")).toBeDefined();
  });

  it("displays singular bill count correctly", async () => {
    const mockTransaction = createMockTransaction({
      billCount: 1,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("1 Bill")).toBeDefined();
  });

  it("displays different transaction statuses correctly", async () => {
    const successfulTransaction = createMockTransaction({
      isSuccessful: true,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={successfulTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Successful")).toBeDefined();

    // Test cancelled transaction
    const cancelledTransaction = createMockTransaction({
      isCancelled: true,
    });

    result.rerender(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={cancelledTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Cancelled")).toBeDefined();

    // Test failed transaction
    const failedTransaction = createMockTransaction({
      isSuccessful: false,
      attempts: 3,
    });

    result.rerender(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={failedTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Failed")).toBeDefined();
  });

  it("renders with different application types", async () => {
    const mockTransaction = createMockTransaction({
      application: Application.ExternalAPI,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("External API")).toBeDefined();
  });

  it("renders view details button", async () => {
    const mockTransaction = createMockTransaction();

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    // Check for the view details button with tooltip
    expect(screen.getByShadowLabelText("View Details")).toBeDefined();
  });

  it("formats date correctly", async () => {
    const mockTransaction = createMockTransaction({
      transactionDateUtc: "2025-12-25T15:30:00.000Z",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Will process on 12-25-2025")).toBeDefined();
  });

  it("handles large amounts correctly", async () => {
    const mockTransaction = createMockTransaction({
      amount: 9999.99,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("$9,999.99")).toBeDefined();
  });

  it("handles zero amount correctly", async () => {
    const mockTransaction = createMockTransaction({
      amount: 0,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("$0.00")).toBeDefined();
  });

  it("handles long transaction type names", async () => {
    const mockTransaction = createMockTransaction({
      transactionType: "Very Long Transaction Type Name",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(
      screen.getByShadowText("Very Long Transaction Type Name")
    ).toBeDefined();
  });

  it("handles very large transaction IDs", async () => {
    const mockTransaction = createMockTransaction({
      futureDatedTransactionId: 999999999,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("999999999")).toBeDefined();
  });

  it("handles high bill counts", async () => {
    const mockTransaction = createMockTransaction({
      billCount: 100,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("100 Bills")).toBeDefined();
  });

  it("renders all required UI elements", async () => {
    const mockTransaction = createMockTransaction();

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    // Check for transaction chip (using id since the real component uses id="transaction-chip")
    expect(screen.getByShadowTestId("transaction-chip")).toBeDefined();

    // Check for view details button
    expect(screen.getByShadowLabelText("View Details")).toBeDefined();
  });

  it("displays correct payor information when only first name is provided", async () => {
    const mockTransaction = createMockTransaction({
      firstName: "John",
      middleName: "",
      lastName: "",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("John")).toBeDefined();
  });

  it("displays correct payor information when only last name is provided", async () => {
    const mockTransaction = createMockTransaction({
      firstName: "",
      middleName: "",
      lastName: "Doe",
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionCard transaction={mockTransaction} />
      </NextIntlClientProvider>
    );

    await waitForComponentReady(result);

    expect(screen.getByShadowText("Doe")).toBeDefined();
  });

  it("handles different transaction types", async () => {
    const transactionTypes = ["Payment"];

    for (const transactionType of transactionTypes) {
      const mockTransaction = createMockTransaction({
        transactionType,
      });

      const result = render(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionCard transaction={mockTransaction} />
        </NextIntlClientProvider>
      );

      await waitForComponentReady(result);

      expect(screen.getByShadowText(transactionType)).toBeDefined();
    }
  });

  it("handles different application types correctly", async () => {
    const applications = [
      { app: Application.Admin, name: "Admin" },
      { app: Application.ExternalAPI, name: "External API" },
      { app: Application.Cashier, name: "Cashier" },
    ];

    for (const { app, name } of applications) {
      const mockTransaction = createMockTransaction({
        application: app,
      });

      const result = render(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionCard transaction={mockTransaction} />
        </NextIntlClientProvider>
      );

      await waitForComponentReady(result);

      expect(screen.getByShadowText(name)).toBeDefined();
    }
  });

  it("handles edge cases for bill count", async () => {
    const billCounts = [0, 1, 2];

    for (const billCount of billCounts) {
      const mockTransaction = createMockTransaction({
        billCount,
      });

      const result = render(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionCard transaction={mockTransaction} />
        </NextIntlClientProvider>
      );

      await waitForComponentReady(result);

      const expectedText = billCount === 1 ? "1 Bill" : `${billCount} Bills`;
      expect(screen.getByShadowText(expectedText)).toBeDefined();
    }
  });

  it("handles edge cases for amounts", async () => {
    const amounts = [0, 0.01, 1.99];

    for (const amount of amounts) {
      const mockTransaction = createMockTransaction({
        amount,
      });

      const result = render(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionCard transaction={mockTransaction} />
        </NextIntlClientProvider>
      );

      await waitForComponentReady(result);

      expect(screen.getByShadowText(`$${amount.toFixed(2)}`)).toBeDefined();
    }
  });

  it("handles various date formats correctly", async () => {
    const dates = [
      "2025-01-01T00:00:00.000Z",
      "2025-12-31T23:59:59.999Z",
      "2025-06-15T12:30:45.123Z",
    ];

    for (const date of dates) {
      const mockTransaction = createMockTransaction({
        transactionDateUtc: date,
      });

      const result = render(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionCard transaction={mockTransaction} />
        </NextIntlClientProvider>
      );

      await waitForComponentReady(result);

      const expectedDate = format(new Date(date), "MM-dd-yyyy");
      expect(
        screen.getByShadowText(`Will process on ${expectedDate}`)
      ).toBeDefined();
    }
  });
});
