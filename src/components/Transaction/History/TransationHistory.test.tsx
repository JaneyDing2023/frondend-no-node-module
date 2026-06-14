import TransactionHistory from "@/components/Transaction/History/TransactionHistory";
import TransactionHistoryCard from "@/components/Transaction/History/TransactionHistoryCard";
import TransactionTypeChip from "@/components/TransactionTypeChip/TransactionTypeChip";
import LoadingProvider from "@/providers/LoadingProvider";
import { Application } from "@/types/enums/Application";
import { TransactionType } from "@/types/enums/TransactionType";
import { TransactionSearchParamKeys } from "@/types/searchParams/TransactionSearchParamKeys";
import {
  ITransaction,
  TransactionSearchResponse,
} from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { head } from "ramda";
import React from "react";
import { screen } from "shadow-dom-testing-library";

const searchResponse: TransactionSearchResponse = {
  isSuccessful: true,
  nextPageToken: 1,
  previousPageToken: null,
  transactions: [
    {
      application: Application.VirtualTerminal,
      createdByUserName: "cashier",
      transactionDate: "12/25/2024",
      transactionId: 1,
      totalAmount: 50.5,
      transactionType: TransactionType.Payment,
      billsCount: 2,
      payorFirstName: "First",
      payorMiddleName: "Middle",
      payorLastName: "Last",
    },
  ],
};

const searchRequest = new Promise<TransactionSearchResponse>((resolve) =>
  resolve(searchResponse)
);

// Mock React.use to return the resolved promise value
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === searchRequest) {
        return searchResponse;
      }

      return promise;
    },
  };
});

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("TransactionHistory", () => {
  it("renders Header", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <LoadingProvider>
          <TransactionHistory
            searchRequest={searchRequest}
            searchParams={new Map<TransactionSearchParamKeys, string>()}
          ></TransactionHistory>
        </LoadingProvider>
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Search Transactions")).toBeDefined();
  });

  it("renders TransactionHistoryCard", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionHistoryCard
          transaction={
            {
              application: Application.VirtualTerminal,
              createdByUserName: "cashier",
              transactionDate: "12/25/2024",
              transactionId: 1,
              totalAmount: 50.5,
              transactionType: TransactionType.Payment,
              billsCount: 2,
              payorFirstName: "First",
              payorMiddleName: "Middle",
              payorLastName: "Last",
            } as ITransaction
          }
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("View Details")).toBeDefined();
  });

  it("renders TransactionHistoryCardHeader", async () => {
    const transaction = {
      application: Application.VirtualTerminal,
      createdByUserName: "cashier",
      transactionDate: "12/25/2024",
      transactionId: 1,
      totalAmount: 50.5,
      transactionType: TransactionType.Payment,
      billsCount: 2,
      payorFirstName: "First",
      payorMiddleName: "Middle",
      payorLastName: "Last",
    } as ITransaction;

    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionHistoryCard transaction={transaction} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    // This should show amount + fee amount of the transaction
    expect(screen.getByShadowText("$50.50")).toBeDefined();
    expect(screen.getByShadowText("Processed on 12-25-2024")).toBeDefined();
  });

  it("renders TransactionTypeChip", async () => {
    const result = render(
      <TransactionTypeChip type={TransactionType.Reversal} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Reversal (Payment)"));
  });

  it("renders N/A for null name", async () => {
    const response: TransactionSearchResponse = {
      isSuccessful: true,
      nextPageToken: 1,
      previousPageToken: 0,
      transactions: [
        {
          application: Application.VirtualTerminal,
          createdByUserName: "cashier",
          transactionDate: "12/25/2024",
          transactionId: 1,
          totalAmount: 50.5,
          transactionType: TransactionType.Payment,
          billsCount: 2,
          payorFirstName: "",
          payorMiddleName: "",
          payorLastName: "",
        },
      ],
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionHistoryCard
          transaction={head(response.transactions) as ITransaction}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("N/A")).toBeDefined();
  });
});
