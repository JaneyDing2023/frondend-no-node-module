import MaintenanceMessageDetailContent from "@/components/Management/Maintenance/Detail/MaintenanceMessageDetailContent";
import { getTimezoneString } from "@/helperFunctions/TimeZoneUtils";
import { MaintenanceMessageDetailResult } from "@/types/maintenanceMessages/MaintenanceMessageDetailResult";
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

vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

const baseSuccessfulResponse: MaintenanceMessageDetailResult = {
  isSuccessful: true,
  detail: {
    applications: ["MerchantView", "VirtualTerminal"],
    timeZone: "Eastern",
    dateFromUtc: "2024-01-12T10:00:00",
    dateToUtc: "2024-01-15T18:00:00",
    messages: [
      {
        language: "English",
        message: "System maintenance scheduled",
        languageName: "English",
      },
      {
        language: "Spanish",
        message: "Mantenimiento del sistema programado",
        languageName: "Spanish",
      },
    ],
    maintenanceMessageId: 1,
  },
};

vi.mock("@/app/api/maintenanceMessages/MaintenanceMessageActions", () => ({
  deleteMerchantMaintenanceMessage: vi.fn(),
  revalidateMaintenanceMessages: vi.fn(),
}));

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("MaintenanceMessageDetailContent", () => {
  describe("Successful response rendering", () => {
    it("renders modal title with correct text", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Maintenance Message")).toBeDefined();
      expect(
        screen.getByShadowText(
          "View maintenance message details, and edit or delete."
        )
      ).toBeDefined();
    });

    it("displays application information correctly", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Application Information")).toBeDefined();
      expect(screen.getByShadowText("Applications")).toBeDefined();
      expect(
        screen.getByShadowText("MerchantView, VirtualTerminal")
      ).toBeDefined();
    });

    it("displays date and time information correctly", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Date and Time")).toBeDefined();
      expect(screen.getByShadowText("Timezone")).toBeDefined();
      expect(screen.getByShadowText("Eastern")).toBeDefined();
      expect(screen.getByShadowText("Date From")).toBeDefined();
      expect(screen.getByShadowText("Date To")).toBeDefined();
    });

    it("displays formatted dates correctly", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      const fromDate = new Date(
        baseSuccessfulResponse.detail.dateFromUtc + "Z"
      );
      const toDate = new Date(baseSuccessfulResponse.detail.dateToUtc + "Z");

      expect(
        screen.getByShadowText(fromDate.toLocaleDateString())
      ).toBeDefined();
      expect(
        screen.getByShadowText(
          fromDate.toLocaleTimeString([], {
            timeZone: getTimezoneString(baseSuccessfulResponse.detail.timeZone),
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        )
      ).toBeDefined();

      expect(screen.getByShadowText(toDate.toLocaleDateString())).toBeDefined();
      expect(
        screen.getByShadowText(
          toDate.toLocaleTimeString([], {
            timeZone: getTimezoneString(baseSuccessfulResponse.detail.timeZone),
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        )
      ).toBeDefined();
    });

    it("displays messages section correctly", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Messages")).toBeDefined();
      expect(screen.getByShadowText("Language")).toBeDefined();
      expect(screen.getByShadowText("English")).toBeDefined();
      expect(screen.getByShadowText("Spanish")).toBeDefined();
      expect(
        screen.getByShadowText("System maintenance scheduled")
      ).toBeDefined();
      expect(
        screen.getByShadowText("Mantenimiento del sistema programado")
      ).toBeDefined();
    });

    it("renders action buttons correctly", async () => {
      const result = render(
        <MaintenanceMessageDetailContent
          detail={baseSuccessfulResponse.detail}
        />
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Edit Message")).toBeDefined();
    });
  });
});
