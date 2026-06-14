import UserDetailModal from "@/components/Management/User/detail/UserDetailModal";
import { UserResponse } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/hooks/useBasePageSearchParam", () => ({
  useBasePageSearchParams: () => new URLSearchParams(),
}));

const successfulMockResponse: UserResponse = {
  isSuccessful: true,
  user: {
    userId: 1,
    firstName: "John",
    lastName: "Doe",
    userName: "john.doe",
    email: "john.doe@example.com",
    role: "Admin",
    assignedMerchants: [
      { merchantId: 1, name: "Merchant 1" },
      { merchantId: 2, name: "Merchant 2" },
    ],
    claims: ["Claim 1", "Claim 2"],
    userGroupId: 0,
    isLockedOut: false,
    mfaPreferredFactor: null,
    b2cObjectId: null,
    linkedUsers: [],
    middleName: "",
    isActive: true,
    emailConfirmed: true,
    password: "",
    confirmPassword: "",
  },
};

const errorMockResponse: UserResponse = {
  isSuccessful: false,
  message: "Generic error message from service",
};

const mockPosssessiveResponse = {
  ...successfulMockResponse,
  user: {
    ...successfulMockResponse.user,
    firstName: "Chris",
  },
};

const errorRequest = new Promise<UserResponse>((resolve) =>
  resolve(errorMockResponse)
);

const userRequest = new Promise<UserResponse>((resolve) =>
  resolve(successfulMockResponse)
);

const possessiveRequest = new Promise<UserResponse>((resolve) =>
  resolve(mockPosssessiveResponse)
);

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === errorRequest) return errorMockResponse;
      if (promise == userRequest) return successfulMockResponse;
      if (promise == possessiveRequest) return mockPosssessiveResponse;
      return promise;
    },
  };
});

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("UserDetailModal", () => {
  it("renders modal with user information", async () => {
    // Mock React.use to return the resolved promise value
    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <UserDetailModal userRequest={userRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.getByShadowText("View User John Doe"));
    expect(screen.getByShadowText("User Information"));
    expect(
      screen.getByShadowText(
        "View John's user profile information below, and take actions on this account."
      )
    );
    expect(screen.getByShadowText("John Doe"));
    expect(screen.getByShadowText("john.doe@example.com"));
    expect(screen.getByShadowText("Merchant 1, Merchant 2"));
    expect(screen.getByShadowText("Claim 1, Claim 2"));
  });

  it("renders modal with correct possessive verbiage", async () => {
    // Mock React.use to return the resolved promise value

    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <UserDetailModal userRequest={possessiveRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(
      screen.getByShadowText(
        "View Chris' user profile information below, and take actions on this account."
      )
    );
  });

  it("renders error card when user request fails", async () => {
    // Mock React.use to return the resolved promise value

    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <UserDetailModal userRequest={errorRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.getByShadowText("Generic error message from service"));
  });
});
