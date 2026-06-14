import MaintenanceMessageDeleteModal from "@/components/Management/Maintenance/Delete/MaintenanceMessageDeleteModal";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

// Mock the API call
vi.mock("@/app/api/MaintenanceMessageActions", () => ({
  deleteMerchantMaintenanceMessage: vi.fn(),
}));

// Mock navigation hooks
// Mock the navigation hooks
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

vi.mock("@/app/api/maintenanceMessages/MaintenanceMessageActions", () => ({
  deleteMerchantMaintenanceMessage: vi.fn(),
  revalidateMaintenanceMessages: vi.fn(),
}));

describe("MaintenanceMessageDeletePage", () => {
  describe("Initial state rendering", () => {
    it("renders modal", async () => {
      const result = render(
        <MaintenanceMessageDeleteModal isOpen onClose={vi.fn()} />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByText("Delete Maintenance Message")).toBeDefined();
      expect(
        screen.getByText("Select to delete your maintenance message or cancel.")
      ).toBeDefined();
      expect(
        screen.getByText(
          "Are you sure you want to delete this maintenance message?"
        )
      ).toBeDefined();
      expect(screen.getByText("This action cannot be undone.")).toBeDefined();

      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Delete Message")).toBeDefined();
    });
  });
});
