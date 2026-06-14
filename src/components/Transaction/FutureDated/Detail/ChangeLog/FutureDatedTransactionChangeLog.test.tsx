import FutureDatedTransactionChangeLog from "@/components/Transaction/FutureDated/Detail/ChangeLog/FutureDatedTransactionChangeLog";
import {
  FutureDatedTransactionHistoryResponse,
  IFutureDatedTransactionHistory,
} from "@/types/FutureDatedTransaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";

// Mock the FutureDatedTransactionChangeLogCard component
vi.mock("./FutureDatedTransactionChangeLogCard", () => ({
  default: function FutureDatedTransactionChangeLogCard({
    history,
  }: {
    history: IFutureDatedTransactionHistory;
  }) {
    return (
      <div data-testid={`change-log-card-${history.id}`}>
        <span>{history.actionDescription}</span>
        <span>{history.userName}</span>
      </div>
    );
  },
}));

vi.mock("@/components/ModalCard/EmptyStateCard", () => ({
  default: function EmptyStateCard({
    title,
    subTitle,
  }: {
    title: string;
    subTitle: string;
  }) {
    return (
      <div data-testid="empty-state-card">
        <span>{title}</span>
        <span>{subTitle}</span>
      </div>
    );
  },
}));

const mockSuccessResponse: FutureDatedTransactionHistoryResponse = {
  isSuccessful: true,
  history: [
    {
      id: 1,
      actionDateTimeUtc: "2026-02-02T20:00:00Z",
      actionDescription: "Amount Changed",
      previousValue: "100.00",
      newValue: "150.00",
      userName: "john.doe",
    },
    {
      id: 2,
      actionDateTimeUtc: "2026-02-03T20:00:00Z",
      actionDescription: "Date Changed",
      previousValue: "2026-03-01",
      newValue: "2026-04-01",
      userName: "jane.doe",
    },
    {
      id: 3,
      actionDateTimeUtc: "2026-02-04T20:00:00Z",
      actionDescription: "Payment Cancelled",
      previousValue: "",
      newValue: "",
      userName: "bob.smith",
    },
  ],
  futureDatedTransactionId: 1,
};

const createMockHistory = (
  overrides: Partial<IFutureDatedTransactionHistory> = {}
): IFutureDatedTransactionHistory => ({
  id: 1,
  actionDateTimeUtc: "2025-01-15T10:30:00.000Z",
  actionDescription: "Amount Changed",
  previousValue: "100.00",
  newValue: "150.00",
  userName: "john.doe",
  ...overrides,
});

describe("FutureDatedTransactionChangeLog", () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockReset();
  });

  describe("History Items Rendering", () => {
    it("renders multiple history items correctly", async () => {
      const result = render(
        <FutureDatedTransactionChangeLog
          response={mockSuccessResponse}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      // Verify all history items are rendered
      expect(result.getByTestId("change-log-card-1")).toBeInTheDocument();
      expect(result.getByTestId("change-log-card-2")).toBeInTheDocument();
      expect(result.getByTestId("change-log-card-3")).toBeInTheDocument();

      // Verify correct content is displayed
      expect(result.getByText("Amount Changed")).toBeInTheDocument();
      expect(result.getByText("Date Changed")).toBeInTheDocument();
      expect(result.getByText("Payment Cancelled")).toBeInTheDocument();
    });

    it("renders correctly with empty history array", async () => {
      const emptyResponse: FutureDatedTransactionHistoryResponse = {
        isSuccessful: true,
        history: [],
        futureDatedTransactionId: 1,
      };

      const result = render(
        <FutureDatedTransactionChangeLog
          response={emptyResponse}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      expect(result.getByTestId("empty-state-card")).toBeInTheDocument();
      expect(result.queryByTestId(/change-log-card-/)).not.toBeInTheDocument();
    });

    it("renders single history item correctly", async () => {
      const singleResponse: FutureDatedTransactionHistoryResponse = {
        isSuccessful: true,
        history: [
          createMockHistory({
            id: 99,
            actionDescription: "Single Change",
            userName: "test.user",
          }),
        ],
        futureDatedTransactionId: 1,
      };

      const result = render(
        <FutureDatedTransactionChangeLog
          response={singleResponse}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      expect(result.getByTestId("change-log-card-99")).toBeInTheDocument();
      expect(result.getByText("Single Change")).toBeInTheDocument();
      expect(result.getByText("test.user")).toBeInTheDocument();
    });

    it("maintains correct order of history items", async () => {
      const result = render(
        <FutureDatedTransactionChangeLog
          response={mockSuccessResponse}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      const cards = result.container.querySelectorAll(
        "[data-testid^='change-log-card-']"
      );
      expect(cards).toHaveLength(3);

      // Verify the cards appear in the expected order
      expect(cards[0]).toHaveAttribute("data-testid", "change-log-card-1");
      expect(cards[1]).toHaveAttribute("data-testid", "change-log-card-2");
      expect(cards[2]).toHaveAttribute("data-testid", "change-log-card-3");
    });
  });

  describe("Props Validation", () => {
    it("passes correct props to each change log card", async () => {
      const customResponse: FutureDatedTransactionHistoryResponse = {
        isSuccessful: true,
        history: [
          createMockHistory({
            id: 1,
            actionDescription: "Test Description",
            userName: "test.user",
            previousValue: "old",
            newValue: "new",
          }),
        ],
        futureDatedTransactionId: 1,
      };

      const result = render(
        <FutureDatedTransactionChangeLog
          response={customResponse}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      // Verify the mocked component receives the correct history object
      expect(result.getByTestId("change-log-card-1")).toBeInTheDocument();
      expect(result.getByText("Test Description")).toBeInTheDocument();
      expect(result.getByText("test.user")).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("handles history items with missing or null values gracefully", async () => {
      const response: FutureDatedTransactionHistoryResponse = {
        isSuccessful: true,
        history: [
          createMockHistory({
            id: 5,
            actionDescription: "",
            userName: "",
            previousValue: "",
            newValue: "",
          }),
        ],
        futureDatedTransactionId: 1,
      };

      const result = render(
        <FutureDatedTransactionChangeLog
          response={response}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      // Should still render the card
      expect(result.getByTestId("change-log-card-5")).toBeInTheDocument();
    });

    it("handles very large history arrays", async () => {
      const response: FutureDatedTransactionHistoryResponse = {
        isSuccessful: true,
        history: Array.from({ length: 100 }, (_, index) =>
          createMockHistory({
            id: index + 1,
            actionDescription: `Change ${index + 1}`,
          })
        ),
        futureDatedTransactionId: 1,
      };

      const result = render(
        <FutureDatedTransactionChangeLog
          response={response}
          onClose={mockOnClose}
        />
      );
      await waitForVegaReady(result, 500);

      // Should render all cards
      const cards = result.container.querySelectorAll(
        "[data-testid^='change-log-card-']"
      );
      expect(cards).toHaveLength(100);
    });
  });
});
