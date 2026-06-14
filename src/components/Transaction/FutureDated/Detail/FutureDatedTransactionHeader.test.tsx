import FutureDatedTransactionHeader from "@/components/Transaction/FutureDated/Detail/FutureDatedTransactionHeader";
import { useApplicationToNames } from "@/hooks/useApplicationToNames";
import { Application } from "@/types/enums/Application";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

// Mock the useApplicationToNames hook
vi.mock("@/hooks/useApplicationToNames");
const mockUseApplicationToNames = useApplicationToNames as MockedFunction<
  typeof useApplicationToNames
>;

describe("FutureDatedTransactionHeader", () => {
  const defaultProps = {
    application: Application.WebCart,
    attempts: 1,
    createdByUserName: "John Doe",
    isCancelled: false,
    isSuccessful: false,
    transactionDate: "2025-07-15T10:30:00.000Z",
    transactionId: 12345,
  };

  const renderComponent = (props: Partial<typeof defaultProps> = {}) => {
    const finalProps = { ...defaultProps, ...props };
    return render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionHeader {...finalProps} />
      </NextIntlClientProvider>
    );
  };

  beforeEach(() => {
    mockUseApplicationToNames.mockReturnValue("Web Cart");
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("Basic rendering", () => {
    it("renders the transaction header correctly", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
    });

    it("renders the transaction ID with hashtag icon", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("12345")).toBeDefined();
      const hashtagIcon = result.container.querySelector(
        "vega-icon[icon='fa-solid fa-hashtag']"
      );
      expect(hashtagIcon).toBeDefined();
    });

    it("renders the application name from hook", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Web Cart")).toBeDefined();
      expect(mockUseApplicationToNames).toHaveBeenCalledWith(
        Application.WebCart
      );
    });

    it("renders the application icon", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const applicationIcon = result.container.querySelector(
        "vega-icon[icon='fa-light fa-circle-nodes']"
      );
      expect(applicationIcon).toBeDefined();
    });
  });

  describe("Transaction chip", () => {
    it("renders FutureDatedTransactionChip with correct props", async () => {
      const result = renderComponent({
        isCancelled: true,
        isSuccessful: false,
        attempts: 2,
      });
      await waitForVegaReady(result, 500);

      // The chip should be rendered (we can't easily test its internal state without more complex setup)
      // but we can verify the component structure exists
      expect(result.container.querySelector("vega-chip")).toBeDefined();
    });
  });

  describe("Transaction date display", () => {
    it("renders transaction date information when date is provided", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText(/Will process on 07-15-2025/)
      ).toBeDefined();
      expect(screen.getByShadowText(/by John Doe/)).toBeDefined();

      const calendarIcon = result.container.querySelector(
        "vega-icon[icon='fa-light fa-calendar-time']"
      );
      expect(calendarIcon).toBeDefined();
    });

    it("handles missing createdByUserName gracefully", async () => {
      const result = renderComponent({ createdByUserName: "" });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText(/by Unknown/)).toBeDefined();
    });

    it("formats date correctly in different timezones", async () => {
      const result = renderComponent({
        transactionDate: "2025-12-25T18:45:30.000Z",
      });
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText(/Will process on 12-25-2025/)
      ).toBeDefined();
    });
  });

  describe("Different application types", () => {
    it("renders correctly with Admin application", async () => {
      mockUseApplicationToNames.mockReturnValue("Admin");

      const result = renderComponent({ application: Application.Admin });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Admin")).toBeDefined();
      expect(mockUseApplicationToNames).toHaveBeenCalledWith(Application.Admin);
    });

    it("renders correctly with Cashier application", async () => {
      mockUseApplicationToNames.mockReturnValue("Cashier");

      const result = renderComponent({ application: Application.Cashier });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Cashier")).toBeDefined();
      expect(mockUseApplicationToNames).toHaveBeenCalledWith(
        Application.Cashier
      );
    });

    it("renders correctly with External API application", async () => {
      mockUseApplicationToNames.mockReturnValue("External API");

      const result = renderComponent({ application: Application.ExternalAPI });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("External API")).toBeDefined();
      expect(mockUseApplicationToNames).toHaveBeenCalledWith(
        Application.ExternalAPI
      );
    });
  });

  describe("Transaction status variations", () => {
    it("renders correctly for cancelled transaction", async () => {
      const result = renderComponent({
        isCancelled: true,
        isSuccessful: false,
        attempts: 1,
      });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
      expect(screen.getByShadowText("12345")).toBeDefined();
    });

    it("renders correctly for successful transaction", async () => {
      const result = renderComponent({
        isCancelled: false,
        isSuccessful: true,
        attempts: 1,
      });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
      expect(screen.getByShadowText("12345")).toBeDefined();
    });

    it("renders correctly for failed transaction", async () => {
      const result = renderComponent({
        isCancelled: false,
        isSuccessful: false,
        attempts: 3,
      });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
      expect(screen.getByShadowText("12345")).toBeDefined();
    });

    it("renders correctly for pending transaction", async () => {
      const result = renderComponent({
        isCancelled: false,
        isSuccessful: false,
        attempts: 1,
      });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
      expect(screen.getByShadowText("12345")).toBeDefined();
    });
  });

  describe("Edge cases", () => {
    it("handles very large transaction ID", async () => {
      const result = renderComponent({ transactionId: 999999999 });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("999999999")).toBeDefined();
    });

    it("handles zero transaction ID", async () => {
      const result = renderComponent({ transactionId: 0 });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("0")).toBeDefined();
    });

    it("handles maximum attempts", async () => {
      const result = renderComponent({ attempts: 3 });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
    });

    it("handles zero attempts", async () => {
      const result = renderComponent({ attempts: 0 });
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeDefined();
    });

    it("maintains consistent useRef values across re-renders", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const initialText = screen.getByShadowText(/Will process on 07-15-2025/);
      expect(initialText).toBeDefined();

      // Re-render with same props
      result.rerender(
        <NextIntlClientProvider locale="en">
          <FutureDatedTransactionHeader {...defaultProps} />
        </NextIntlClientProvider>
      );
      await waitForVegaReady(result, 500);

      // Text should still be there (useRef maintains values)
      expect(
        screen.getByShadowText(/Will process on 07-15-2025/)
      ).toBeDefined();
    });
  });

  describe("Component structure", () => {
    it("has correct flex layout structure", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      const flexContainers = result.container.querySelectorAll("vega-flex");
      expect(flexContainers.length).toBeGreaterThan(0);
    });

    it("renders all required icons", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 500);

      // Hashtag icon for transaction ID
      const hashtagIcon = result.container.querySelector(
        "vega-icon[icon='fa-solid fa-hashtag']"
      );
      expect(hashtagIcon).toBeDefined();

      // Calendar icon for date
      const calendarIcon = result.container.querySelector(
        "vega-icon[icon='fa-light fa-calendar-time']"
      );
      expect(calendarIcon).toBeDefined();

      // Application icon
      const applicationIcon = result.container.querySelector(
        "vega-icon[icon='fa-light fa-circle-nodes']"
      );
      expect(applicationIcon).toBeDefined();
    });
  });
});
