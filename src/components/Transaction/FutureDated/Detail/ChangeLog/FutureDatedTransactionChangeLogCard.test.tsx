import FutureDatedTransactionChangeLogCard from "@/components/Transaction/FutureDated/Detail/ChangeLog/FutureDatedTransactionChangeLogCard";
import { IFutureDatedTransactionHistory } from "@/types/FutureDatedTransaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

describe("FutureDatedTransactionChangeLogCard", () => {
  const createMockHistory = (
    overrides: Partial<IFutureDatedTransactionHistory> = {}
  ): IFutureDatedTransactionHistory => ({
    id: 123,
    actionDateTimeUtc: "2025-01-15T10:30:00.000Z",
    actionDescription: "Amount Changed",
    previousValue: "100.00",
    newValue: "150.00",
    userName: "john.doe",
    ...overrides,
  });

  describe("Action Description Display", () => {
    it("renders action description correctly for regular changes", async () => {
      const history = createMockHistory({
        actionDescription: "Amount Changed",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Amount Changed")).toBeDefined();
    });

    it("displays 'Payment Deleted' when action description contains 'Cancel'", async () => {
      const history = createMockHistory({
        actionDescription: "Cancel Payment",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Payment Deleted")).toBeDefined();
    });

    it("applies error text color when action description contains 'Cancel'", async () => {
      const history = createMockHistory({
        actionDescription: "Cancel Payment",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      const actionElement = result.container.querySelector(
        'vega-font[color="text-error"]'
      );
      expect(actionElement).toBeDefined();
      expect(actionElement?.textContent).toBe("Payment Deleted");
    });

    it("applies primary text color for non-cancel actions", async () => {
      const history = createMockHistory({
        actionDescription: "Amount Changed",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      const actionElement = result.container.querySelector(
        'vega-font[color="text-primary"]'
      );
      expect(actionElement).toBeDefined();
      expect(actionElement?.textContent).toBe("Amount Changed");
    });
  });

  describe("Action Subtext", () => {
    it("renders formatted date and username in subtext", async () => {
      const history = createMockHistory({
        actionDateTimeUtc: "2025-01-15T14:30:25",
        userName: "jane.smith",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("01/15/2025 02:30:25 PM by jane.smith")
      ).toBeDefined();
    });

    it("handles different time zones correctly", async () => {
      const history = createMockHistory({
        actionDateTimeUtc: "2025-12-31T23:59:59",
        userName: "system.admin",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("12/31/2025 11:59:59 PM by system.admin")
      ).toBeDefined();
    });
  });

  describe("Previous Value Display", () => {
    it("renders string previous value correctly", async () => {
      const history = createMockHistory({
        actionDescription: "Description Changed",
        previousValue: "Old Description",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Was Old Description")).toBeDefined();
    });
  });

  describe("New Value Display", () => {
    it("renders new value without 'Was' prefix when newValue is truthy", async () => {
      const history = createMockHistory({
        actionDescription: "Amount Changed",
        newValue: "200.00",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("200.00")).toBeDefined();
    });
  });

  describe("Date Handling", () => {
    it("handles different date action types correctly", async () => {
      const history = createMockHistory({
        actionDescription: "Transaction Date Modified",
        previousValue: "2025-01-01T00:00:00",
        newValue: "2025-01-02T00:00:00",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Was 01/01/2025")).toBeDefined();
      expect(screen.getByShadowText("01/02/2025")).toBeDefined();
    });

    it("treats non-date actions as string values", async () => {
      const history = createMockHistory({
        actionDescription: "Status Updated",
        previousValue: "Pending",
        newValue: "Completed",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Was Pending")).toBeDefined();
      expect(screen.getByShadowText("Completed")).toBeDefined();
    });
  });

  describe("Card Structure", () => {
    it("renders with correct card styling", async () => {
      const history = createMockHistory();

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      const card = result.container.querySelector("vega-card");
      expect(card).toBeDefined();
      expect(card).toHaveAttribute("padding", "size-20");
      expect(card).toHaveAttribute("variant", "border");
    });

    it("renders with grid layout", async () => {
      const history = createMockHistory();

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      const grid = result.container.querySelector("vega-grid");
      expect(grid).toBeDefined();
      expect(grid).toHaveProperty("column", 2);
      expect(grid).toHaveAttribute("gap", "size-16");
    });

    it("renders action info in left column", async () => {
      const history = createMockHistory({
        actionDescription: "Test Action",
        actionDateTimeUtc: "2025-01-15T10:30:00",
        userName: "test.user",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Test Action")).toBeDefined();
      expect(
        screen.getByShadowText("01/15/2025 10:30:00 AM by test.user")
      ).toBeDefined();
    });

    it("renders values in right column with end alignment", async () => {
      const history = createMockHistory({
        previousValue: "Previous",
        newValue: "New",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      const rightColumn = result.container.querySelector(
        'vega-flex[alignItems="end"]'
      );
      expect(rightColumn).toBeDefined();
    });
  });

  describe("Edge Cases", () => {
    it("handles very long action descriptions", async () => {
      const history = createMockHistory({
        actionDescription:
          "This is a very long action description that might wrap to multiple lines and should still be displayed correctly",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText(
          "This is a very long action description that might wrap to multiple lines and should still be displayed correctly"
        )
      ).toBeDefined();
    });

    it("handles special characters in values", async () => {
      const history = createMockHistory({
        previousValue: "$1,234.56 (USD)",
        newValue: "$2,345.67 (USD)",
        userName: "user@domain.com",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Was $1,234.56 (USD)")).toBeDefined();
      expect(screen.getByShadowText("$2,345.67 (USD)")).toBeDefined();
    });

    it("handles midnight UTC times correctly", async () => {
      const history = createMockHistory({
        actionDateTimeUtc: "2025-01-15T00:00:00",
        userName: "midnight.user",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("01/15/2025 12:00:00 AM by midnight.user")
      ).toBeDefined();
    });
  });

  describe("Value Type Detection", () => {
    it("correctly identifies date changes by action description", async () => {
      const dateActionDescriptions = [
        "Payment Date Changed",
        "Due Date Modified",
        "Schedule Date Updated",
        "Expiration Date Set",
      ];

      for (const actionDescription of dateActionDescriptions) {
        const history = createMockHistory({
          actionDescription,
          previousValue: "2025-01-01T00:00:00",
          newValue: "2025-01-02T00:00:00",
        });

        const result = render(
          <FutureDatedTransactionChangeLogCard history={history} />
        );
        await waitForVegaReady(result, 500);

        expect(screen.getByShadowText("Was 01/01/2025")).toBeDefined();
        expect(screen.getByShadowText("01/02/2025")).toBeDefined();

        result.unmount();
      }
    });

    it("treats non-date actions as string values regardless of format", async () => {
      const history = createMockHistory({
        actionDescription: "Reference Number Changed",
        previousValue: "2025-01-01T00:00:00", // Looks like a date but isn't a date action
        newValue: "2025-01-02T00:00:00",
      });

      const result = render(
        <FutureDatedTransactionChangeLogCard history={history} />
      );
      await waitForVegaReady(result, 500);

      // Should be treated as strings, not formatted as dates
      expect(screen.getByShadowText("Was 2025-01-01T00:00:00")).toBeDefined();
      expect(screen.getByShadowText("2025-01-02T00:00:00")).toBeDefined();
    });
  });
});
