import ApiCredentialSearch from "@/components/Management/ApiCredentials/Search/ApiCredentialSearch";
import { UserSearchResponse } from "@/types/User.types";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

const apiCredentialSearchResponse = {
  isSuccessful: true,
  message: "",
  users: [
    {
      userId: 1,
      firstName: "API",
      lastName: "Test",
      userName: "apicredential",
      email: "api.credential@example.com",
      role: "API",
      isActive: true,
    },
  ],
  totalCount: 1,
} as UserSearchResponse;

const apiCredentialSearchParameters = new Map<UserSearchParamKeys, string>([
  ["searchTerm", "Test Value"],
]);

describe("ApiCredentialSearch", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ApiCredentialSearch
          searchParams={apiCredentialSearchParameters}
          searchResponse={apiCredentialSearchResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Search Credentials")).toBeDefined();
  });

  it("renders results", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ApiCredentialSearch
          searchParams={apiCredentialSearchParameters}
          searchResponse={apiCredentialSearchResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("apicredential")).toBeDefined();
    expect(screen.getByShadowText("api.credential@example.com")).toBeDefined();
  });

  it("renders empty state when no results", async () => {
    const emptyResponse = {
      ...apiCredentialSearchResponse,
      users: [],
      totalCount: 0,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <ApiCredentialSearch
          searchParams={apiCredentialSearchParameters}
          searchResponse={emptyResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("No API Credentials found")).toBeDefined();
  });

  it("renders search subtitle", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ApiCredentialSearch
          searchParams={apiCredentialSearchParameters}
          searchResponse={apiCredentialSearchResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("Search by username or email address.")
    ).toBeDefined();
  });
});
