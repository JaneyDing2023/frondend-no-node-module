import UnlockUserContent from "@/components/Management/User/Unlock/UnlockUserContent";
import { IUser } from "@/types/User.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
// Mock the navigation hooks
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
  }),
}));

vi.mock("@/app/api/UserActions", () => ({
  unlockUser: vi.fn(),
}));

describe("UnlockUserContent", () => {
  const mockUser: IUser = {
    userId: 123,
    userName: "testuser",
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    isActive: true,
    isLockedOut: true,
    mfaPreferredFactor: null,
    b2cObjectId: null,
    assignedMerchants: [],
    linkedUsers: [],
    password: "",
    userGroupId: 0,
    middleName: "",
    role: "",
    claims: [],
    emailConfirmed: false,
    confirmPassword: "",
  };

  describe("Initial state (NotStarted)", () => {
    it("renders the initial unlock confirmation modal", async () => {
      const result = render(
        <UnlockUserContent user={mockUser} onCancel={vi.fn()} />
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("Would you like to unlock testuser?")
      ).toBeDefined();
      expect(
        screen.getByShadowText(
          "This action will restore the ability for the user to log-in."
        )
      ).toBeDefined();
    });

    it("renders Cancel and Unlock Account buttons", async () => {
      const result = render(
        <UnlockUserContent user={mockUser} onCancel={vi.fn()} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Unlock Account")).toBeDefined();
    });
  });
});
