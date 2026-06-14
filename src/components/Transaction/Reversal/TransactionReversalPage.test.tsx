import TransactionReversalPage from "@/components/Transaction/Reversal/TransactionReversalPage";
import LoadingProvider from "@/providers/LoadingProvider";
import {
  IMerchantTransactionReversalConfigurations,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { Application } from "@/types/enums/Application";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ReversalType } from "@/types/enums/ReversalType";
import { TransactionType } from "@/types/enums/TransactionType";
import {
  ReversalTypeResponse,
  TransactionDetailResponse,
} from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { use } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react", async () => {
  const actualReact = await vi.importActual("react");
  return {
    ...actualReact,
    use: vi.fn(),
  };
});

const mockedUse = vi.mocked(use);

const mockPush = vi.fn();

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
    id: "789",
  }),
}));

vi.mock("@/components/Transaction/Reversal/TransactionReversalContent", () => ({
  default: function MockTransactionReversalContent() {
    return <div data-testid="reversal-content">Reversal Content</div>;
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

// --- Mock data ---

const mockMerchantConfig: IMerchantTransactionReversalConfigurations = {
  allowDynamicFeeRefunds: false,
  chargeConvenienceFee: true,
};

const mockMerchantConfigSuccess: MerchantConfigurationResult<
  IMerchantTransactionReversalConfigurations,
  true
> = {
  isSuccessful: true,
  merchantFriendlyName: "Test Merchant",
  merchantConfigValues: mockMerchantConfig,
};

const mockMerchantConfigFailure: MerchantConfigurationResult<
  IMerchantTransactionReversalConfigurations,
  false
> = {
  isSuccessful: false,
  message: "Failed to load merchant configuration",
};

const mockReversalTypeVoid: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.Void,
  feeReversalType: ReversalType.Void,
};

const mockReversalTypeReturn: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.Return,
  feeReversalType: ReversalType.Return,
};

const mockReversalTypeNone: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.None,
  feeReversalType: ReversalType.None,
};

const mockReversalTypeFailure: ReversalTypeResponse<false> = {
  isSuccessful: false,
  message: "Failed to determine reversal type",
};

const mockTransactionDetailSuccess: TransactionDetailResponse<true> = {
  isSuccessful: true,
  transaction: {
    transactionId: 9710632,
    originalTransactionId: null,
    transactionDate: "2025-01-30T12:00:00Z",
    transactionType: TransactionType.Payment,
    amount: 100,
    feeAmount: 5,
    totalAmount: 105,
    netAmount: 100,
    netFeeAmount: 5,
    totalNetAmount: 100,
    reversalCode: null,
    application: Application.VirtualTerminal,
    createdByUserName: "Test User",
    billTransactions: [
      {
        billTypeName: "Tax Bill",
        id1Label: "Parcel Number",
        id1: "123456",
        amount: 100,
        netAmount: 100,
      },
    ],
    authorizations: [
      {
        authorizationType: AuthorizationType.Base,
        paymentMethod: PaymentMethod.VISACredit,
        authCode: "048593",
        referenceNumber: "1732136689",
        gateway: Gateway.POSGateway,
        gatewayBatchID: "40422",
        batchCloseDate: "2025-01-30T12:00:00Z",
        maskedAccountNumber: "4448",
        avsResultText: null,
        cvvResultText: null,
      },
    ],
    transactionEvents: [],
    payor: {
      firstName: "John",
      lastName: "Doe",
      middleName: "",
      address: "123 Main St",
      city: "Springfield",
      state: "IL",
      country: "US",
      postalCode: "62701",
      emailAddress: "john.doe@example.com",
      phoneNumber: null,
      phoneNumberRegionCode: null,
    },
  },
};

const mockTransactionDetailFailure: TransactionDetailResponse<false> = {
  isSuccessful: false,
  message: "Failed to load transaction details",
};

function setupUseMock(
  merchantConfig: MerchantConfigurationResult<IMerchantTransactionReversalConfigurations>,
  reversalType: ReversalTypeResponse,
  transactionDetail: TransactionDetailResponse
) {
  const values = [merchantConfig, reversalType, transactionDetail];
  let callIndex = 0;
  mockedUse.mockImplementation(() => values[callIndex++ % values.length]);
}

function renderPage(
  merchantConfig: MerchantConfigurationResult<IMerchantTransactionReversalConfigurations> = mockMerchantConfigSuccess,
  reversalType: ReversalTypeResponse = mockReversalTypeVoid,
  transactionDetail: TransactionDetailResponse = mockTransactionDetailSuccess
) {
  setupUseMock(merchantConfig, reversalType, transactionDetail);
  return render(
    <NextIntlClientProvider locale="en">
      <LoadingProvider>
        <TransactionReversalPage
          merchantConfigurationRequest={Promise.resolve(
            merchantConfig as MerchantConfigurationResult<IMerchantTransactionReversalConfigurations>
          )}
          reversalTypeRequest={Promise.resolve(
            reversalType as ReversalTypeResponse
          )}
          transactionDetailRequest={Promise.resolve(
            transactionDetail as TransactionDetailResponse
          )}
        />
      </LoadingProvider>
    </NextIntlClientProvider>
  );
}

describe("TransactionReversalPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("when all requests are successful", () => {
    describe("and reversalType is Void", () => {
      it("renders the progress tracker and reversal content", async () => {
        const result = renderPage();
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="reversal-content"]')
        ).not.toBeNull();
        expect(
          result.container.querySelector('[data-testid="error-card"]')
        ).toBeNull();
      });

      it("does not show an error card", async () => {
        const result = renderPage();
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="error-card"]')
        ).toBeNull();
      });
    });

    describe("and reversalType is Return", () => {
      it("renders the progress tracker and reversal content", async () => {
        const result = renderPage(
          mockMerchantConfigSuccess,
          mockReversalTypeReturn,
          mockTransactionDetailSuccess
        );
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="reversal-content"]')
        ).not.toBeNull();
        expect(
          result.container.querySelector('[data-testid="error-card"]')
        ).toBeNull();
      });
    });

    describe("and reversalType is None", () => {
      it("renders an ErrorCard with a 'cannot be reversed' message", async () => {
        const result = renderPage(
          mockMerchantConfigSuccess,
          mockReversalTypeNone,
          mockTransactionDetailSuccess
        );
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="error-card"]')
        ).not.toBeNull();
        expect(
          result.container.querySelector('[data-testid="error-message"]')
        ).toHaveTextContent("This transaction cannot be reversed.");
      });

      it("does not render the reversal content", async () => {
        const result = renderPage(
          mockMerchantConfigSuccess,
          mockReversalTypeNone,
          mockTransactionDetailSuccess
        );
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="reversal-content"]')
        ).toBeNull();
      });

      it("renders the ErrorCard without a close button", async () => {
        const result = renderPage(
          mockMerchantConfigSuccess,
          mockReversalTypeNone,
          mockTransactionDetailSuccess
        );
        await waitForVegaReady(result, 500);

        expect(
          result.container.querySelector('[data-testid="error-close-button"]')
        ).toBeNull();
      });
    });
  });

  describe("when merchantConfiguration request is not successful", () => {
    it("renders an ErrorCard with the failure message", async () => {
      const result = renderPage(
        mockMerchantConfigFailure,
        mockReversalTypeVoid,
        mockTransactionDetailSuccess
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load merchant configuration");
    });

    it("does not render the reversal content", async () => {
      const result = renderPage(
        mockMerchantConfigFailure,
        mockReversalTypeVoid,
        mockTransactionDetailSuccess
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="reversal-content"]')
      ).toBeNull();
    });

    it("navigates to transaction details when Close is clicked", async () => {
      const result = renderPage(
        mockMerchantConfigFailure,
        mockReversalTypeVoid,
        mockTransactionDetailSuccess
      );
      await waitForVegaReady(result, 500);

      const closeButton = result.container.querySelector(
        '[data-testid="error-close-button"]'
      ) as HTMLElement;
      await userEvent.click(closeButton);

      expect(mockPush).toHaveBeenCalledWith(
        "/test-merchant/transactions/history/789/details"
      );
    });
  });

  describe("when reversalType request is not successful", () => {
    it("renders an ErrorCard with the failure message", async () => {
      const result = renderPage(
        mockMerchantConfigSuccess,
        mockReversalTypeFailure,
        mockTransactionDetailSuccess
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to determine reversal type");
    });

    it("does not render the reversal content", async () => {
      const result = renderPage(
        mockMerchantConfigSuccess,
        mockReversalTypeFailure,
        mockTransactionDetailSuccess
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="reversal-content"]')
      ).toBeNull();
    });
  });

  describe("when transactionDetail request is not successful", () => {
    it("renders an ErrorCard with the failure message", async () => {
      const result = renderPage(
        mockMerchantConfigSuccess,
        mockReversalTypeVoid,
        mockTransactionDetailFailure
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load transaction details");
    });

    it("does not render the reversal content", async () => {
      const result = renderPage(
        mockMerchantConfigSuccess,
        mockReversalTypeVoid,
        mockTransactionDetailFailure
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="reversal-content"]')
      ).toBeNull();
    });
  });

  describe("when multiple requests are not successful", () => {
    it("renders an ErrorCard with all failure messages concatenated", async () => {
      const result = renderPage(
        mockMerchantConfigFailure,
        mockReversalTypeFailure,
        mockTransactionDetailFailure
      );
      await waitForVegaReady(result, 500);

      const errorMessage = result.container.querySelector(
        '[data-testid="error-message"]'
      );
      expect(errorMessage).not.toBeNull();
      expect(errorMessage).toHaveTextContent(
        "Failed to load merchant configuration"
      );
      expect(errorMessage).toHaveTextContent(
        "Failed to determine reversal type"
      );
      expect(errorMessage).toHaveTextContent(
        "Failed to load transaction details"
      );
    });

    it("navigates to transaction details when Close is clicked", async () => {
      const result = renderPage(
        mockMerchantConfigFailure,
        mockReversalTypeFailure,
        mockTransactionDetailFailure
      );
      await waitForVegaReady(result, 500);

      const closeButton = result.container.querySelector(
        '[data-testid="error-close-button"]'
      ) as HTMLElement;
      await userEvent.click(closeButton);

      expect(mockPush).toHaveBeenCalledWith(
        "/test-merchant/transactions/history/789/details"
      );
    });
  });
});
