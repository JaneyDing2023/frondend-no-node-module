import UserAddModal from "@/components/Management/User/Add/UserAddModal";
import { UserResponse } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/components/Management/User/Add/UserEntryForm", () => ({
  default: function UserEntryForm() {
    return <div>Entry Form</div>;
  },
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

const userRequest = new Promise<UserResponse>((resolve) =>
  resolve(successfulMockResponse)
);

// Mock React.use to return the resolved promise value
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    use: (promise: unknown) => {
      if (promise === userRequest) {
        return successfulMockResponse;
      }

      return promise;
    },
  };
});

vi.mock("@/app/api/UserActions", () => ({
  insertUser: vi.fn(),
}));

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("UserAddModal", () => {
  it("renders user modal component", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <UserAddModal userRequest={userRequest} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowText("New User")).toBeDefined();
    expect(screen.getByShadowLabelText("Cancel")).toBeDefined();
    expect(screen.getByShadowText("Entry Form")).toBeDefined();
  });
});
