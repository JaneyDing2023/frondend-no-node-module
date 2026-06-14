import UserEntryForm from "@/components/Management/User/Add/UserEntryForm";
import { ClaimType } from "@/types/enums/ClaimType";
import { Role } from "@/types/enums/Role";
import { UserCreateEdit } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const user: UserCreateEdit = {
  firstName: "TesterFirst",
  middleName: "TesterMiddle",
  lastName: "TesterLast",
  email: "test@email.com",
  userName: "testAdmin",
  role: Role.Merchant.toString(),
  claims: [ClaimType.ManageBills.toString()],
  userId: 0,
  userGroupId: 1,
  assignedMerchantIds: ["1"],
  password: "TempPass123!",
  confirmPassword: "TempPass123!",
  isActive: true,
  isLockedOut: false,
  mfaPreferredFactor: "",
  b2cObjectId: "",
  linkedUsers: [],
  emailConfirmed: true,
};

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

describe("UserEntryForm", () => {
  it("renders with value when passed a User", async () => {
    const result = render(<UserEntryForm user={user} userUpdater={vi.fn()} />);

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowLabelText("First Name")).toHaveValue(
      user.firstName
    );
    expect(screen.getByShadowLabelText("Middle Name")).toHaveValue(
      user.middleName
    );
    expect(screen.getByShadowLabelText("Last Name")).toHaveValue(user.lastName);

    expect(screen.getByShadowLabelText("Email Address")).toHaveValue(
      user.email
    );
    expect(screen.getByShadowLabelText("User Name")).toHaveValue(user.userName);
  });

  it("only renders specific roles in the drop-down", async () => {
    const result = render(<UserEntryForm user={user} userUpdater={vi.fn()} />);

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
