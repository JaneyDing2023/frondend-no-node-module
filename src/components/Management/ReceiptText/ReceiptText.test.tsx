import ReceiptText from "@/components/Management/ReceiptText/ReceiptText";
import { MerchantConfigurationResult } from "@/types/configurations";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

// Mock the API actions
const mockUpdateReceiptTextConfiguration = vi.fn();

vi.mock(
  "@/app/api/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    updateReceiptTextConfiguration: (...args: unknown[]) =>
      mockUpdateReceiptTextConfiguration(...args),
  })
);

vi.mock("./ReceiptTextContent", () => ({
  default: function ReceiptTextContent({
    footer,
  }: {
    footer: React.ReactElement;
  }) {
    return (
      <div>
        <div>Mocked ReceiptTextContent</div>
        {footer}
      </div>
    );
  },
}));

vi.mock("@/components/ErrorCard/ErrorCard", () => ({
  default: function ErrorCard({ footer }: { footer: React.ReactElement }) {
    return (
      <div>
        <div>Mocked ErrorCard</div>
        {footer}
      </div>
    );
  },
}));

// Mock responses for testing
// eslint-disable-next-line prefer-const
let mockUseResponse: MerchantConfigurationResult<{
  receiptText: string;
}> | null = null;

// Mock React's use hook
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    use: () => mockUseResponse,
  };
});

// Mock React's use hook for testing
vi.mock("react", async () => {
  const actual = await vi.importActual("react");
  return {
    ...actual,
    use: (promise: unknown) => {
      return mockUseResponse;
    },
  };
});

const createSuccessfulRequest = (
  receiptText: string
): Promise<MerchantConfigurationResult<{ receiptText: string }>> => {
  return Promise.resolve({
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
      receiptText,
    },
  });
};

const createFailedRequest = (
  message: string
): Promise<MerchantConfigurationResult<{ receiptText: string }>> => {
  return Promise.resolve({
    isSuccessful: false,
    message,
  });
};

const renderComponentWithSuccess = (
  receiptText: string = "Test receipt text"
) => {
  mockUseResponse = {
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
      receiptText,
    },
  };

  return render(
    <NextIntlClientProvider locale="en">
      <ReceiptText request={createSuccessfulRequest(receiptText)} />
    </NextIntlClientProvider>
  );
};

const renderComponentWithError = (
  errorMessage: string = "Something went wrong"
) => {
  mockUseResponse = {
    isSuccessful: false,
    message: errorMessage,
  };

  return render(
    <NextIntlClientProvider locale="en">
      <ReceiptText request={createFailedRequest(errorMessage)} />
    </NextIntlClientProvider>
  );
};

describe("ReceiptText", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("when request is successful", () => {
    it("renders the content", async () => {
      const result = renderComponentWithSuccess();
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Mocked ReceiptTextContent")).toBeDefined();
    });
  });

  describe("when request fails", () => {
    it("renders error card instead of content", async () => {
      const result = renderComponentWithError("error message");
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Mocked ErrorCard")).toBeDefined();
    });
  });
});
