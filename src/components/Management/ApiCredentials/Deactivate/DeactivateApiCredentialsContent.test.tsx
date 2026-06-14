import DeactivateApiCredentialsContent from "@/components/Management/ApiCredentials/Deactivate/DeactivateApiCredentialsContent";
import { IUser } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

function getPossessiveForm(name: string): string {
  return name + (name.endsWith("s") ? "'" : "'s");
}

const mockUserBase: IUser = {
  userId: 123,
  firstName: "Jane",
  lastName: "Doe",
  userName: "jdoe",
  email: "jane.doe@example.com",
  isActive: true,
  userGroupId: 0,
  middleName: "",
  role: "",
  claims: [],
  emailConfirmed: false,
  isLockedOut: false,
  mfaPreferredFactor: null,
  b2cObjectId: null,
  assignedMerchants: [],
  linkedUsers: [],
  password: "",
  confirmPassword: "",
};

vi.mock("@/app/api/UserActions", () => ({ deactivateUser: vi.fn() }));

describe("DeactivateApiCredentialsContent", () => {
  const possessiveUserName = getPossessiveForm(mockUserBase.userName);

  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <DeactivateApiCredentialsContent
          onDone={vi.fn()}
          onCancel={vi.fn()}
          setShowCloseButton={vi.fn()}
          user={mockUserBase}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getAllByShadowText(
        `Are you sure you want to deactivate ${possessiveUserName} API?`
      )
    ).toBeDefined();
  });
});
