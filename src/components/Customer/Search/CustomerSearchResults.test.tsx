import CustomerSearchResults from "@/components/Customer/Search/CustomerSearchResults";
import { SearchParamProvider } from "@/providers/SearchParamProvider";
import { CustomerSearchResponse } from "@/types/CustomerResponse";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { screen } from "shadow-dom-testing-library";

/**
 * Setup *
 */
const customerSearchResults = new Promise<CustomerSearchResponse>((resolve) =>
  resolve({
    isSuccessful: true,
    totalCount: 4,
    items: [
      {
        id: 1,
        firstName: "Bobby",
        lastName: "Johnson",
        emailAddress: "bobby.johnson@test.com",
        merchantCustomerId: "bobby.johnson@test.com",
        phoneNumber: "4051236547",
        zip: "73072",
      },
      {
        id: 2,
        firstName: "Chris",
        lastName: "Crites",
        emailAddress: "chris.crites@test.com",
        merchantCustomerId: "crites.crites@test.com",
        phoneNumber: "4052236589",
        zip: "73071",
      },
      {
        id: 3,
        firstName: "Tony",
        lastName: "Norris",
        emailAddress: "tony.norris@test.com",
        merchantCustomerId: "tony.norris@test.com",
        phoneNumber: "4053236512",
        zip: "73010",
      },
      {
        id: 4,
        firstName: "Dalton",
        lastName: "Claxton",
        emailAddress: "dalton.claxton@test.com",
        merchantCustomerId: "dalton.claxton@test.com",
        phoneNumber: "4055236635",
        zip: "73129",
      },
    ],
  })
);

const customerSearchParameters = new Map<CustomerSearchParamKeys, string>([
  ["firstName", ""],
  ["lastName", ""],
  ["emailAddress", ""],
  ["searchTerm", "testsearch"],
  ["page", "10"],
  ["searchType", SearchType.Standard],
  ["pageSize", "10"],
]);

const mockResponse: CustomerSearchResponse = {
  isSuccessful: false,
  message: "no results found",
};
const request = new Promise<CustomerSearchResponse>((resolve) =>
  resolve(mockResponse)
);

// Mock React.use to return the resolved promise value
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === request) {
        return mockResponse;
      }
      return promise;
    },
  };
});

describe("CustomerSearch", () => {
  it("renders provided error message", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <SearchParamProvider>
          <CustomerSearchResults
            searchParams={customerSearchParameters}
            request={request}
          />
        </SearchParamProvider>
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);
    expect(screen.getByShadowText("no results found")).toBeDefined();
  });

  it("renders customer results", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerSearchResults
          searchParams={customerSearchParameters}
          request={customerSearchResults}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);
    expect(
      result.container.querySelector(`Transactions for Johnson, Bobby`)
    ).toBeDefined();
    expect(
      result.container.querySelector(`Bills for Crites, Chris`)
    ).toBeDefined();
    expect(
      result.container.querySelector(`Details for Norris, Tony`)
    ).toBeDefined();
    expect(
      result.container.querySelector(`Payments for Claxton, Dalton`)
    ).toBeDefined();
  });
});
