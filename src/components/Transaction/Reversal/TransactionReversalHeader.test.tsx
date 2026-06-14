import TransactionReversalHeader from "@/components/Transaction/Reversal/TransactionReversalHeader";
import LoadingProvider from "@/providers/LoadingProvider";
import { ReversalType } from "@/types/enums/ReversalType";
import { ReversalTypeResponse } from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { use } from "react";
import { screen } from "shadow-dom-testing-library";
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
    id: "456",
  }),
}));

const successfulNoneResponse: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.None,
  feeReversalType: ReversalType.None,
};

const successfulReturnResponse: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.Return,
  feeReversalType: ReversalType.None,
};

const successfulVoidResponse: ReversalTypeResponse<true> = {
  isSuccessful: true,
  reversalType: ReversalType.Void,
  feeReversalType: ReversalType.None,
};

const unsuccessfulResponse: ReversalTypeResponse<false> = {
  isSuccessful: false,
  message: "Failed to determine reversal type",
};

function renderHeader(
  response: ReversalTypeResponse,
  children: React.ReactNode = <div data-testid="children">child content</div>
) {
  mockedUse.mockReturnValue(response);

  return render(
    <NextIntlClientProvider locale="en">
      <LoadingProvider>
        <TransactionReversalHeader
          reversalTypeRequest={Promise.resolve(response)}
        >
          {children}
        </TransactionReversalHeader>
      </LoadingProvider>
    </NextIntlClientProvider>
  );
}

describe("TransactionReversalHeader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("when response is successful with ReversalType.None", () => {
    it("renders 'Transaction' as the primary heading", async () => {
      const result = renderHeader(
        successfulNoneResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Transaction")).toBeInTheDocument();
    });

    it("renders 'This transaction cannot be reversed.' as the secondary text", async () => {
      const result = renderHeader(
        successfulNoneResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("This transaction cannot be reversed.")
      ).toBeInTheDocument();
    });

    it("renders children inside the ContentPage", async () => {
      const result = renderHeader(
        successfulNoneResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="children"]')
      ).toBeInTheDocument();
    });
  });

  describe("when response is successful with ReversalType.Return (Refund)", () => {
    it("renders 'Refund Transaction' as the primary heading", async () => {
      const result = renderHeader(
        successfulReturnResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Refund Transaction")).toBeInTheDocument();
    });

    it("renders 'Refund an amount on your transaction or cancel.' as the secondary text", async () => {
      const result = renderHeader(
        successfulReturnResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText(
          "Refund an amount on your transaction or cancel."
        )
      ).toBeInTheDocument();
    });

    it("renders children inside the ContentPage", async () => {
      const result = renderHeader(
        successfulReturnResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="children"]')
      ).toBeInTheDocument();
    });
  });

  describe("when response is successful with ReversalType.Void", () => {
    it("renders 'Void Transaction' as the primary heading", async () => {
      const result = renderHeader(
        successfulVoidResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(screen.getByShadowText("Void Transaction")).toBeInTheDocument();
    });

    it("renders 'Void an amount on your transaction or cancel.' as the secondary text", async () => {
      const result = renderHeader(
        successfulVoidResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText("Void an amount on your transaction or cancel.")
      ).toBeInTheDocument();
    });
  });

  describe("when response is not successful", () => {
    it("renders children without a ContentPage wrapper", async () => {
      const result = renderHeader(unsuccessfulResponse as ReversalTypeResponse);
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="children"]')
      ).toBeInTheDocument();
    });

    it("does not render a ContentPage back button", async () => {
      const result = renderHeader(unsuccessfulResponse as ReversalTypeResponse);
      await waitForVegaReady(result, 500);

      expect(result.container.querySelector("vega-button-circle")).toBeNull();
    });

    it("does not render any transaction header text", async () => {
      const result = renderHeader(unsuccessfulResponse as ReversalTypeResponse);
      await waitForVegaReady(result, 500);

      expect(screen.queryByShadowText("Transaction")).not.toBeInTheDocument();
    });
  });

  describe("back navigation", () => {
    it("navigates to transaction details when the back button is clicked", async () => {
      const result = renderHeader(
        successfulReturnResponse as ReversalTypeResponse
      );
      await waitForVegaReady(result, 500);

      const backButton = result.container.querySelector("vega-button-circle");
      act(() => {
        backButton?.dispatchEvent(
          new CustomEvent("vegaClick", { bubbles: true })
        );
      });

      expect(mockPush).toHaveBeenCalledWith(
        "/test-merchant/transactions/history/456/details"
      );
    });
  });
});
