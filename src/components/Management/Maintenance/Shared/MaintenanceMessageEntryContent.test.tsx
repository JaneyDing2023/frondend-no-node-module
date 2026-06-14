import { Application } from "@/types/enums/Application";
import { IMaintenanceMessage } from "@/types/maintenanceMessages";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AddMaintenanceMessageContent from "../Add/AddMaintenanceMessageContent";
import EditMaintenanceMessageContent from "../Edit/EditMaintenanceMessageContent";
import NewMessageInputCard from "./NewMessageInputCard";

// Mock the navigation hooks
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

// Mock the server action
vi.mock("@/app/api/maintenanceMessages/MaintenanceMessageActions", () => ({
  createMerchantMaintenanceMessage: vi.fn(),
}));

// Mock child components
vi.mock("./MaintenanceMessageDateTimeSelection", () => ({
  default: function MaintenanceMessageDateTimeSelection() {
    return <div data-testid="date-time-selection">Date Time Selection</div>;
  },
}));

vi.mock("./AddMaintenanceMessageProcessingModal", () => ({
  default: function AddMaintenanceMessageProcessingModal() {
    return <div data-testid="processing-modal">Processing Modal</div>;
  },
}));

vi.mock("./NewMessageLimitModal", () => ({
  default: function NewMessageLimitModal({ open }: { open: boolean }) {
    return open ? <div data-testid="limit-modal">Limit Modal</div> : null;
  },
}));

describe("AddMaintenanceMessageContent", () => {
  const mockApplications = [
    {
      applicationId: Application.VirtualTerminal,
      isActive: true,
      maintenanceStartDateUtc: null,
      maintenanceEndDateUtc: null,
    },
    {
      applicationId: Application.MerchantView,
      isActive: true,
      maintenanceStartDateUtc: null,
      maintenanceEndDateUtc: null,
    },
  ];

  const mockLanguages = ["English", "Spanish", "French"];
  const mockLocalTimeZone = 4; //Eastern

  const mockMaintenanceMessageDetail: IMaintenanceMessage = {
    maintenanceMessageId: 1,
    applications: ["Virtual Terminal", "Merchant View"],
    timeZone: "Eastern",
    dateFromUtc: "2025-11-05T10:00:00",
    dateToUtc: "2025-11-05T14:00:00",
    messages: [
      {
        language: "English",
        message: "Scheduled maintenance in progress",
        languageName: "English",
      },
      {
        language: "Spanish",
        message: "Mantenimiento programado en progreso",
        languageName: "Spanish",
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Initial Rendering - Step 0", () => {
    it("renders the add page header with correct text", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      expect(
        screen.getAllByShadowText("New Maintenance Message")
      ).toBeDefined();
      expect(
        screen.getByText("Enter fields to set up a new maintenance message.")
      ).toBeDefined();
    });

    it("renders the edit page header with correct text", async () => {
      await act(async () => {
        const result = render(
          <EditMaintenanceMessageContent
            applications={mockApplications}
            languages={mockLanguages}
            localTimeZone={mockLocalTimeZone}
            detail={mockMaintenanceMessageDetail}
          />
        );

        await waitForVegaReady(result, 500);
      });

      expect(
        screen.getAllByShadowText("Edit Maintenance Message")
      ).toBeDefined();
      expect(
        screen.getByText("Enter fields to update the maintenance message.")
      ).toBeDefined();
    });

    it("renders the progress tracker", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const progressTracker = document.body.querySelector(
        "vega-progress-tracker"
      );
      expect(progressTracker).toBeInTheDocument();
      expect(progressTracker).toHaveProperty("current", 0);
    });

    it("renders application selection card", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("Application Selection")
      ).toBeInTheDocument();
      const appSelect = document.body.querySelector(
        '[data-vega-form="applications"]'
      );
      expect(appSelect).toBeInTheDocument();
      expect(appSelect).toHaveAttribute("required");
    });

    it("renders timezone selection card", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const timezoneSelect = document.body.querySelector(
        '[data-vega-form="timezone"]'
      );
      expect(timezoneSelect).toBeInTheDocument();
      expect(timezoneSelect).toHaveAttribute("required");
    });

    it("renders date time selection component", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("date-time-selection")).toBeInTheDocument();
    });

    it("renders Next button", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Next")).toBeInTheDocument();
    });

    it("initializes with default timezone from props", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const timezoneSelect = document.body.querySelector(
        '[data-vega-form="timezone"]'
      );
      expect(timezoneSelect).toHaveValue("Eastern");
    });
  });

  describe("Step 1 - Message Details", () => {
    it("does not render message details section initially", async () => {
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      expect(
        screen.queryByShadowText("Message Details")
      ).not.toBeInTheDocument();
    });

    it("enforces a 500 character maxLength on the message textarea", async () => {
      const result = render(
        <NewMessageInputCard
          message={{
            id: "1",
            language: "English",
            languageName: "English",
            message: "a".repeat(501),
          }}
          languageOptions={["English", "Spanish"]}
          onDelete={vi.fn()}
          onMessageUpdate={vi.fn()}
        />
      );

      await waitForVegaReady(result, 500);

      const textarea = result.container.querySelector(
        '[data-vega-form="messageEntry-English"]'
      );
      expect(textarea).toBeInTheDocument();
      expect(textarea).toHaveProperty("maxLength", 500);
    });

    it("renders empty state when no messages exist", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      // Navigate to step 1 by clicking Next
      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);

      expect(
        screen.getByShadowText("No maintenance messages available")
      ).toBeInTheDocument();
      expect(
        screen.getByShadowText('Select "New Message" to add a new message.')
      ).toBeInTheDocument();
    });

    it("displays New Message button on step 1", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("New Message")).toBeInTheDocument();
    });

    it("shows message count chip", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);

      const chip = document.body.querySelector("vega-chip");
      expect(chip).toBeInTheDocument();
      expect(chip).toHaveAttribute("text", "0/3");
    });

    it("renders Back and Save Changes buttons on step 1", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);

      expect(screen.getByShadowText("Back")).toBeInTheDocument();
      expect(screen.getByShadowText("Save Changes")).toBeInTheDocument();
    });
  });

  describe("Adding Messages", () => {
    it("adds a new message when New Message button is clicked", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      // Navigate to step 1
      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);

      await waitForVegaReady(result, 500);

      // Click New Message
      const newMessageButton = screen.getByShadowText("New Message");
      await user.click(newMessageButton);

      await waitForVegaReady(result, 500);

      // Empty state should no longer be visible
      expect(
        screen.queryByShadowText("No maintenance messages available")
      ).not.toBeInTheDocument();
    });

    it("updates message count chip after adding messages", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);
      await waitForVegaReady(result, 500);

      const newMessageButton = screen.getByShadowText("New Message");
      await user.click(newMessageButton);
      await waitForVegaReady(result, 500);

      const chip = result.container.querySelector("vega-chip");
      expect(chip).toHaveAttribute("text", "1/3");
    });

    it("shows limit modal when trying to add more messages than languages available", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);
      await waitForVegaReady(result, 500);

      const newMessageButton = screen.getByShadowText("New Message");

      // Add maximum number of messages (3 languages)
      await user.click(newMessageButton);
      await user.click(newMessageButton);
      await user.click(newMessageButton);
      await waitForVegaReady(result, 500);

      // Try to add one more
      await user.click(newMessageButton);
      await waitForVegaReady(result, 500);

      expect(screen.getByTestId("limit-modal")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("allows navigating back from step 1 to step 0", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      // Go to step 1
      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);
      await waitForVegaReady(result, 500);

      // Go back to step 0
      const backButton = screen.getByShadowText("Back");
      await user.click(backButton);
      await waitForVegaReady(result, 500);

      // Should show step 0 content
      expect(
        screen.getByShadowText("Application Selection")
      ).toBeInTheDocument();
      expect(
        screen.queryByShadowText("Message Details")
      ).not.toBeInTheDocument();
    });

    it("updates progress tracker when navigating between steps", async () => {
      const user = userEvent.setup();
      const result = render(
        <AddMaintenanceMessageContent
          applications={mockApplications}
          languages={mockLanguages}
          localTimeZone={mockLocalTimeZone}
        />
      );

      await waitForVegaReady(result, 500);

      const progressTracker = result.container.querySelector(
        "vega-progress-tracker"
      );
      expect(progressTracker).toHaveProperty("current", 0);

      const nextButton = screen.getByShadowText("Next");
      await user.click(nextButton);
      await waitForVegaReady(result, 500);

      expect(progressTracker).toHaveProperty("current", 1);
    });
  });
});
