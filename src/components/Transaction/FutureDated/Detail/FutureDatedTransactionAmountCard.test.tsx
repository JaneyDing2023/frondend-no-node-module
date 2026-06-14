import FutureDatedTransactionAmountCard from "@/components/Transaction/FutureDated/Detail/FutureDatedTransactionAmountCard";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("TransactionAmountCard", () => {
  it("renders amount", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Base Amount")).toBeDefined();
    expect(screen.getByShadowText("$50.00")).toBeDefined();
  });

  it("renders fee amount", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Fee Amount")).toBeDefined();
    expect(screen.getByShadowText("$2.00")).toBeDefined();
  });

  it("renders total amount", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <FutureDatedTransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Total Amount")).toBeDefined();
    expect(screen.getByShadowText("$52.00")).toBeDefined();
  });
});
