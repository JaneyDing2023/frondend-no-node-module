import MaintenanceMessagesContent from "@/components/Management/Maintenance/MaintenanceMessagesContent";
import { MaintenanceMessagesResult } from "@/types/maintenanceMessages/MaintenanceMessagesResult";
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

const mockSuccessfulResponseWithMessages: MaintenanceMessagesResult = {
  isSuccessful: true,
  messages: [
    {
      maintenanceMessageId: 1,
      dateFromUtc: "2025-01-01T08:00:00",
      dateToUtc: "2025-01-02T08:00:00",
      timeZone: "Eastern",
      applications: ["MerchantView", "VirtualTerminal"],
      messages: [
        {
          language: "English",
          message: "System maintenance in progress ENGLISH",
          languageName: "English",
        },
        {
          language: "Spanish",
          message: "System maintenance in progress ENGLISH",
          languageName: "Spanish",
        },
      ],
    },
    {
      maintenanceMessageId: 2,
      dateFromUtc: "2025-02-01T10:00:00",
      dateToUtc: "2025-02-02T10:00:00",
      timeZone: "Central",
      applications: ["VirtualTerminal"],
      messages: [
        {
          language: "English",
          languageName: "English",
          message: "Another maintenance message",
        },
      ],
    },
  ],
};

const mockSuccessfulResponseWithoutMessages: MaintenanceMessagesResult = {
  isSuccessful: true,
  messages: [],
};

beforeEach(() => {
  // Reset the mock before each test
  vi.clearAllMocks();
});

describe("MaintenanceMessagesContent", () => {
  it("renders maintenance message table when messages are available", async () => {
    const result = render(
      <MaintenanceMessagesContent
        messages={mockSuccessfulResponseWithMessages.messages}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Maintenance Events")).toBeInTheDocument();
    expect(
      screen.getByShadowText("Inform users of upcoming maintenance.")
    ).toBeInTheDocument();
    expect(
      screen.getByShadowText(
        "Add, edit, or delete maintenance messages in multiple languages."
      )
    ).toBeInTheDocument();

    // Verify table headers
    expect(screen.getByShadowText("Applications")).toBeInTheDocument();
    expect(screen.getByShadowText("Languages")).toBeInTheDocument();
    expect(screen.getByShadowText("Start Date")).toBeInTheDocument();
    expect(screen.getByShadowText("End Date")).toBeInTheDocument();
    expect(screen.getByShadowText("Actions")).toBeInTheDocument();

    // Verify table data
    expect(
      screen.getByShadowText("MerchantView, VirtualTerminal")
    ).toBeInTheDocument();

    // Verify footer buttons
    expect(
      screen.getByShadowText("New Maintenance Message")
    ).toBeInTheDocument();
  });

  it("renders empty state message when no messages are available", async () => {
    const result = render(
      <MaintenanceMessagesContent
        messages={mockSuccessfulResponseWithoutMessages.messages}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("No Maintenance Messages available.")
    ).toBeInTheDocument();
    expect(
      screen.getByShadowText(
        "You currently have no maintenance messages setup."
      )
    ).toBeInTheDocument();
  });

  it("formats date with timezone correctly", async () => {
    const result = render(
      <MaintenanceMessagesContent
        messages={mockSuccessfulResponseWithMessages.messages}
      />
    );

    await waitForVegaReady(result, 500);
    expect(screen.getByShadowText("1/1/2025, 3:00 AM EST")).toBeInTheDocument();
    expect(screen.getByShadowText("1/2/2025, 3:00 AM EST")).toBeInTheDocument();
  });

  it("handles multiple languages correctly", async () => {
    const result = render(
      <MaintenanceMessagesContent
        messages={mockSuccessfulResponseWithMessages.messages}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("English, Spanish")).toBeInTheDocument();
    expect(screen.getByShadowText("English")).toBeInTheDocument();
  });
});
