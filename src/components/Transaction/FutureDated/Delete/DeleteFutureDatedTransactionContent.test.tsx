import DeleteFutureDatedTransactionContent from "@/components/Transaction/FutureDated/Delete/DeleteFutureDatedTransactionContent";
import { ProgressState } from "@/types/enums/ProgressState";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/app/api/FutureDatedPaymentActions", () => ({
  deleteFutureDatedTransaction: vi.fn(),
}));

describe("DeleteFutureDatedPaymentContent", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <DeleteFutureDatedTransactionContent
          onCancel={vi.fn()}
          progressState={ProgressState.NotStarted}
          setProgressState={vi.fn()}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getAllByShadowText("Are you sure you want to delete this payment?")
    ).toBeDefined();
  });
});
