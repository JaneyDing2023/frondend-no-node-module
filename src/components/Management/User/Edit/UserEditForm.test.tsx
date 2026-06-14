import UserEditForm from "@/components/Management/User/Edit/UserEditForm";
import { ClaimType } from "@/types/enums/ClaimType";
import { Role } from "@/types/enums/Role";
import { UserCreateEdit } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

// Mock Next.js navigation hooks
vi.mock("next/navigation", () => ({
  useParams: vi.fn(),
}));

// Mock the i18n navigation
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

const user: UserCreateEdit = {
  firstName: "TesterFirst",
  middleName: "TesterMiddle",
  lastName: "TesterLast",
  role: "Admin",
  claims: [ClaimType.ManageBills.toString()],
  userId: 0,
  userGroupId: 1,
  assignedMerchantIds: ["1"],
  password: "TempPass123!",
  confirmPassword: "TempPass123!",
  isActive: false,
  isLockedOut: false,
  mfaPreferredFactor: "email",
  b2cObjectId: null,
  userName: "testuser",
  email: "testuser@example.com",
  emailConfirmed: true,
  linkedUsers: [],
};

describe("UserEditForm", () => {
  it("renders with value when passed a User", async () => {
    const result = render(<UserEditForm user={user} userUpdater={vi.fn()} />);

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowLabelText("First Name")).toHaveValue(
      user.firstName
    );
    expect(screen.getByShadowLabelText("Middle Name")).toHaveValue(
      user.middleName
    );
    expect(screen.getByShadowLabelText("Last Name")).toHaveValue(user.lastName);

    expect(result.container.querySelector("vega-input-select")).toHaveValue(
      Role.Admin.toString()
    );
  });

  it("only renders specific roles in the drop-down", async () => {
    const result = render(<UserEditForm user={user} userUpdater={vi.fn()} />);

    await waitForVegaReady(result, 5000);

    const roleSelect = result.container.querySelector("vega-input-select");
    expect(roleSelect).toBeDefined();

    // Get the source prop which contains the role options
    const source = roleSelect?.source;
    const optionIds = source?.map((item: { id: string }) => item.id) || [];

    // Verify the expected roles are present (sorted by displayName)
    expect(optionIds).toEqual([
      Role.AdvancedCashier.toString(),
      Role.Cashier.toString(),
      Role.CashierPlus.toString(),
      Role.Reporting.toString(),
      Role.ReportingAdvancedCashier.toString(),
    ]);
  });
});
