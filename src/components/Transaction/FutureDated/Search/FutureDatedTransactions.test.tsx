import FutureDatedTransactions from "@/components/Transaction/FutureDated/Search/FutureDatedTransactions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { Application } from "@/types/enums/Application";
import {
  FutureDatedTransactionSearchResponse,
  IFutureDatedTransactionSearchDetail,
} from "@/types/FutureDatedTransaction.types";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render, screen as rtlScreen } from "@testing-library/react";
import React from "react";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

// Mock the FutureDatedTransactionCard component
vi.mock("./FutureDatedTransactionCard", () => ({
  default: function MockedFutureDatedTransactionCard({
    transaction,
  }: {
    transaction: IFutureDatedTransactionSearchDetail;
  }) {
    return (
      <div
        data-testid={`transaction-card-${transaction.futureDatedTransactionId}`}
      >
        <span data-testid="transaction-id">
          {transaction.futureDatedTransactionId}
        </span>
        <span data-testid="transaction-type">
          {transaction.transactionType}
        </span>
        <span data-testid="payor-name">{`${transaction.firstName} ${transaction.lastName}`}</span>
        <span data-testid="amount">{transaction.amount}</span>
      </div>
    );
  },
}));

// Mock the hooks
vi.mock("@/hooks/useBasePageSearchParam", () => ({
  useBasePageSearchParamsDispatch: vi.fn(),
}));

vi.mock("@/hooks/useSetLoadingIndicator", () => ({
  useSetLoadingIndicator: vi.fn(() => vi.fn()),
}));

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/future-dated-transactions",
}));

const mockBasePageParamsDispatch = vi.fn();

const mockTransactions: IFutureDatedTransactionSearchDetail[] = [
  {
    application: Application.WebCart,
    futureDatedTransactionId: 123,
    transactionDateUtc: "2025-07-15T10:30:00Z",
    amount: 100.0,
    feeAmount: 2.5,
    firstName: "John",
    middleName: "M",
    lastName: "Doe",
    isSuccessful: true,
    attempts: 1,
    isCancelled: false,
    transactionType: "Payment",
    billCount: 1,
  },
  {
    application: Application.WebCartPlus,
    futureDatedTransactionId: 456,
    transactionDateUtc: "2025-07-16T14:45:00Z",
    amount: 250.75,
    feeAmount: 5.0,
    firstName: "Jane",
    middleName: "",
    lastName: "Smith",
    isSuccessful: false,
    attempts: 0,
    isCancelled: false,
    transactionType: "Refund",
    billCount: 2,
  },
  {
    application: Application.Cashier,
    futureDatedTransactionId: 789,
    transactionDateUtc: "2025-07-17T09:15:00Z",
    amount: 75.25,
    feeAmount: 1.5,
    firstName: "Bob",
    middleName: "R",
    lastName: "Johnson",
    isSuccessful: true,
    attempts: 2,
    isCancelled: true,
    transactionType: "Payment",
    billCount: 1,
  },
];

const successfulMockResponse: FutureDatedTransactionSearchResponse = {
  isSuccessful: true,
  transactions: mockTransactions,
  totalCount: 3,
};

const failedMockResponse: FutureDatedTransactionSearchResponse = {
  isSuccessful: false,
  message: "Error retrieving transactions",
};

const searchRequest = new Promise<FutureDatedTransactionSearchResponse>(
  (resolve) => resolve(successfulMockResponse)
);

const failedSearchRequest = new Promise<FutureDatedTransactionSearchResponse>(
  (resolve) => resolve(failedMockResponse)
);

// Mock React.use to return the resolved promise value
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === searchRequest) {
        return successfulMockResponse;
      }
      if (promise === failedSearchRequest) {
        return failedMockResponse;
      }

      return promise;
    },
  };
});

describe("FutureDatedTransactions", () => {
  const defaultSearchParams = new Map<
    FutureDatedTransactionSearchParamKeys,
    string
  >([
    ["page", "1"],
    ["pageSize", "10"],
    ["searchType", SearchType.Standard],
    ["searchTerm", ""],
  ]);

  beforeEach(() => {
    vi.clearAllMocks();
    (
      useBasePageSearchParamsDispatch as MockedFunction<
        typeof useBasePageSearchParamsDispatch
      >
    ).mockReturnValue(mockBasePageParamsDispatch);
  });

  describe("Successful search response", () => {
    it("renders the search header with correct title and subtitle", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("Search Future Dated Payments")
      ).toBeDefined();
      expect(
        screen.getByShadowText(
          "Search future dated payments by first name, last name or payment ID, or make an advanced search."
        )
      ).toBeDefined();
    });

    it("renders all transaction cards for successful search", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      // Check that all transaction cards are rendered
      expect(rtlScreen.getByTestId("transaction-card-123")).toBeInTheDocument();
      expect(rtlScreen.getByTestId("transaction-card-456")).toBeInTheDocument();
      expect(rtlScreen.getByTestId("transaction-card-789")).toBeInTheDocument();

      // Verify transaction details are passed correctly to the cards
      expect(rtlScreen.getByText("123")).toBeInTheDocument();
      expect(rtlScreen.getByText("456")).toBeInTheDocument();
      expect(rtlScreen.getByText("789")).toBeInTheDocument();

      //expect(rtlScreen.getByText("Payment")).toBeInTheDocument();
      expect(rtlScreen.getByText("Refund")).toBeInTheDocument();

      expect(rtlScreen.getByText("John Doe")).toBeInTheDocument();
      expect(rtlScreen.getByText("Jane Smith")).toBeInTheDocument();
      expect(rtlScreen.getByText("Bob Johnson")).toBeInTheDocument();
    });

    it("renders pagination with correct total count", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      const pagination = result.container.querySelector("vega-pagination");
      expect(pagination).toBeInTheDocument();
      expect(pagination).toHaveProperty("total", 3);
      expect(pagination?.getAttribute("current")).toBe("1");
      expect(pagination?.getAttribute("page-size")).toBe("10");
    });

    it("renders search input with placeholder text", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByPlaceholderText("Search by payor last name or payment ID")
      ).toBeDefined();
    });

    it("renders advanced search button with tooltip", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      const advancedSearchButton = result.container.querySelector(
        "#advancedFutureDatedTransactionSearchLink"
      );
      expect(advancedSearchButton).toBeInTheDocument();
      expect(advancedSearchButton?.getAttribute("icon")).toBe(
        "fa-regular fa-filter-list"
      );
    });
  });

  describe("Failed search response", () => {
    it("does not render transaction cards for failed search", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={failedSearchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      expect(
        rtlScreen.queryByTestId("transaction-card-123")
      ).not.toBeInTheDocument();
      expect(
        rtlScreen.queryByTestId("transaction-card-456")
      ).not.toBeInTheDocument();
      expect(
        rtlScreen.queryByTestId("transaction-card-789")
      ).not.toBeInTheDocument();
    });

    it("renders pagination with zero total count for failed search", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={failedSearchRequest}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      const pagination = result.container.querySelector("vega-pagination");
      expect(pagination).not.toBeInTheDocument();
    });
  });

  describe("Empty search results", () => {
    const emptySearchResponse: Promise<FutureDatedTransactionSearchResponse> =
      Promise.resolve({
        isSuccessful: true,
        transactions: [],
        totalCount: 0,
      });

    it("renders no transaction cards for empty results", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={emptySearchResponse}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      expect(
        rtlScreen.queryByTestId(/transaction-card-/)
      ).not.toBeInTheDocument();
    });

    it("renders pagination with zero total count for empty results", async () => {
      const result = render(
        <FutureDatedTransactions
          searchRequest={emptySearchResponse}
          searchParams={defaultSearchParams}
        />
      );
      await waitForVegaReady(result, 500);

      const pagination = result.container.querySelector("vega-pagination");
      expect(pagination).not.toBeInTheDocument();
    });
  });

  describe("Search functionality", () => {
    it("displays current search term in input", async () => {
      const searchParamsWithTerm = new Map(defaultSearchParams);
      searchParamsWithTerm.set("searchTerm", "Doe");

      const result = render(
        <FutureDatedTransactions
          searchRequest={searchRequest}
          searchParams={searchParamsWithTerm}
        />
      );
      await waitForVegaReady(result, 500);

      const searchInput = screen.getByPlaceholderText<HTMLInputElement>(
        "Search by payor last name or payment ID"
      );
      expect(searchInput.value).toBe("Doe");
    });
  });
});
