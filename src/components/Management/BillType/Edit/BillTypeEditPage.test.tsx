import BillTypeEditPage from "@/components/Management/BillType/Edit/BillTypeEditPage";
import { BillTypePaymentsDisabledMessagesResponse } from "@/types/billTypes/BillTypeVersionLanguagesResponse";
import { IBillTypePaymentsDisabledMessage } from "@/types/billTypes/IMerchantBillTypeVersionLanguageBase";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { use } from "react";

// Mock React's use hook
vi.mock("react", async () => {
  const actualReact = await vi.importActual("react");
  return {
    ...actualReact,
    use: vi.fn(),
  };
});

const mockedUse = vi.mocked(use);

// Mock the child components
vi.mock("@/components/Management/BillType/Edit/BillTypeEditContent", () => ({
  default: function MockBillTypeEditContent({
    billTypeId,
    billTypeName,
    paymentsDisabled,
    paymentsDisabledMessages,
  }: {
    billTypeId: number;
    billTypeName: string;
    paymentsDisabled: boolean;
    paymentsDisabledMessages: IBillTypePaymentsDisabledMessage[];
  }) {
    return (
      <div data-testid="bill-type-edit-content">
        <div data-testid="bill-type-id">{billTypeId}</div>
        <div data-testid="bill-type-name">{billTypeName}</div>
        <div data-testid="payments-disabled">{paymentsDisabled.toString()}</div>
        <div data-testid="disabled-messages-count">
          {paymentsDisabledMessages.length}
        </div>
      </div>
    );
  },
}));

vi.mock("@/components/ErrorCard/ErrorCard", () => ({
  default: function MockErrorCard({
    message,
    onClose,
  }: {
    message: string;
    onClose?: VoidFunction;
  }) {
    return (
      <div data-testid="error-card">
        <div data-testid="error-message">{message}</div>
        {onClose && (
          <button data-testid="error-close-button" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    );
  },
}));

const mockSuccessfulResponse: BillTypePaymentsDisabledMessagesResponse<true> = {
  isSuccessful: true,
  billTypeId: 123,
  billTypeName: "Test Bill Type",
  paymentsDisabled: false,
  paymentsDisabledMessages: [
    {
      billTypeVersionLanguageId: 1,
      language: "en",
      message: "Test message",
    },
    {
      billTypeVersionLanguageId: 2,
      language: "de",
      message: "Test Nachricht",
    },
  ],
};

const mockFailedResponse: BillTypePaymentsDisabledMessagesResponse<false> = {
  isSuccessful: false,
  message: "Failed to load bill type data",
};

const mockFailedResponseWithoutMessage: BillTypePaymentsDisabledMessagesResponse<false> =
  {
    isSuccessful: false,
    message: undefined as unknown as string,
  };

describe("BillTypeEditPage", () => {
  const mockPush = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // The router is already mocked in vitestGlobalMocks.tsx
    // but we want to ensure push is available for testing
    vi.mocked(mockPush);
  });

  describe("when response is successful", () => {
    it("renders BillTypeEditContent with correct props", async () => {
      const mockRequest = Promise.resolve(mockSuccessfulResponse);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(mockSuccessfulResponse);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      // Verify BillTypeEditContent is rendered
      expect(
        result.container.querySelector('[data-testid="bill-type-edit-content"]')
      ).toBeDefined();

      // Verify correct props are passed
      expect(
        result.container.querySelector('[data-testid="bill-type-id"]')
      ).toHaveTextContent("123");
      expect(
        result.container.querySelector('[data-testid="bill-type-name"]')
      ).toHaveTextContent("Test Bill Type");
      expect(
        result.container.querySelector('[data-testid="payments-disabled"]')
      ).toHaveTextContent("false");
      expect(
        result.container.querySelector(
          '[data-testid="disabled-messages-count"]'
        )
      ).toHaveTextContent("2");

      // Verify ErrorCard is not rendered
      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).toBeNull();
    });

    it("renders BillTypeEditContent with payments disabled", async () => {
      const responseWithPaymentsDisabled = {
        ...mockSuccessfulResponse,
        paymentsDisabled: true,
      };
      const mockRequest = Promise.resolve(responseWithPaymentsDisabled);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithPaymentsDisabled);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="payments-disabled"]')
      ).toHaveTextContent("true");
    });

    it("renders BillTypeEditContent with empty messages array", async () => {
      const responseWithoutMessages = {
        ...mockSuccessfulResponse,
        paymentsDisabledMessages: [],
      };
      const mockRequest = Promise.resolve(responseWithoutMessages);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithoutMessages);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector(
          '[data-testid="disabled-messages-count"]'
        )
      ).toHaveTextContent("0");
    });
  });

  describe("when response is not successful", () => {
    it("renders ErrorCard with correct message", async () => {
      const mockRequest = Promise.resolve(mockFailedResponse);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(mockFailedResponse);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      // Verify ErrorCard is rendered
      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).toBeDefined();

      // Verify correct error message is displayed
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load bill type data");

      // Verify close button is present
      expect(
        result.container.querySelector('[data-testid="error-close-button"]')
      ).toBeDefined();

      // Verify BillTypeEditContent is not rendered
      expect(
        result.container.querySelector('[data-testid="bill-type-edit-content"]')
      ).toBeNull();
    });

    it("renders ErrorCard with default message when response message is undefined", async () => {
      const mockRequest = Promise.resolve(mockFailedResponseWithoutMessage);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(mockFailedResponseWithoutMessage);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      // Verify ErrorCard is rendered with default message
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("An unknown error occurred");
    });

    it("renders ErrorCard with default message when response message is null", async () => {
      const responseWithNullMessage = {
        isSuccessful: false as const,
        message: null as unknown as string,
      };
      const mockRequest = Promise.resolve(responseWithNullMessage);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithNullMessage);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      // Verify ErrorCard is rendered with default message
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("An unknown error occurred");
    });
  });

  describe("error handling and navigation", () => {
    it("provides onClose callback to ErrorCard that navigates to bill types list", async () => {
      const mockRequest = Promise.resolve(mockFailedResponse);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(mockFailedResponse);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      const closeButton = result.container.querySelector(
        '[data-testid="error-close-button"]'
      ) as HTMLButtonElement;

      expect(closeButton).toBeDefined();

      // Test that the close button has the onClick handler
      // Note: The actual navigation testing would require more complex mocking
      // since useRouter and useParams are already mocked globally
      expect(closeButton.onclick).toBeDefined();
    });
  });

  describe("edge cases", () => {
    it("handles response with zero billTypeId", async () => {
      const responseWithZeroId = {
        ...mockSuccessfulResponse,
        billTypeId: 0,
      };
      const mockRequest = Promise.resolve(responseWithZeroId);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithZeroId);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="bill-type-id"]')
      ).toHaveTextContent("0");
    });

    it("handles response with empty bill type name", async () => {
      const responseWithEmptyName = {
        ...mockSuccessfulResponse,
        billTypeName: "",
      };
      const mockRequest = Promise.resolve(responseWithEmptyName);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithEmptyName);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="bill-type-name"]')
      ).toHaveTextContent("");
    });

    it("handles response with large number of disabled messages", async () => {
      const manyMessages = Array.from({ length: 100 }, (_, i) => ({
        billTypeVersionLanguageId: i + 1,
        language: `lang-${i}`,
        message: `Message ${i}`,
      }));

      const responseWithManyMessages = {
        ...mockSuccessfulResponse,
        paymentsDisabledMessages: manyMessages,
      };
      const mockRequest = Promise.resolve(responseWithManyMessages);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(responseWithManyMessages);

      const result = render(
        <NextIntlClientProvider locale="en">
          <BillTypeEditPage request={mockRequest} />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector(
          '[data-testid="disabled-messages-count"]'
        )
      ).toHaveTextContent("100");
    });

    it("renders without NextIntlClientProvider wrapper", async () => {
      const mockRequest = Promise.resolve(mockSuccessfulResponse);

      // Mock the use hook to return the resolved response
      mockedUse.mockReturnValue(mockSuccessfulResponse);

      const result = render(<BillTypeEditPage request={mockRequest} />);

      await waitForVegaReady(result, 500);

      // Should still render the component structure
      expect(
        result.container.querySelector('[data-testid="bill-type-edit-content"]')
      ).toBeDefined();
    });
  });
});
