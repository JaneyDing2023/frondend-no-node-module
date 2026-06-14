import UserSearch from "@/components/Management/User/Search/UserSearch";
import { UserSearchResponse } from "@/types/User.types";
import { UserSearchParamKeys } from "@/types/searchParams/UserSearchParamKeys";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

const userSearchResponse = {
  isSuccessful: true,
  message: "",
  users: [
    {
      userId: 1,
      firstName: "Test",
      lastName: "Search",
      userName: "testuser",
      email: "test.search@example.com",
      role: "Admin",
      isActive: true,
    },
  ],
  totalCount: 1,
} as UserSearchResponse;

const userSearchParameters = new Map<UserSearchParamKeys, string>([
  ["searchTerm", "Test Value"],
]);

describe("UserSearch", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <UserSearch
          searchParams={userSearchParameters}
          searchResponse={userSearchResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Search Users")).toBeDefined();
  });

  it("renders results", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <UserSearch
          searchParams={userSearchParameters}
          searchResponse={userSearchResponse}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Search, Test")).toBeDefined();
    expect(screen.getByShadowText("testuser")).toBeDefined();
    expect(screen.getByShadowText("Admin")).toBeDefined();
    expect(screen.getByShadowText("test.search@example.com")).toBeDefined();
  });
});
