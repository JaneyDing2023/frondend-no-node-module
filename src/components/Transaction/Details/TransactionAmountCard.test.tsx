import TransactionAmountCard from "@/components/Transaction/Details/TransactionAmountCard";
import { TransactionType } from "@/types/enums/TransactionType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("TransactionAmountCard", () => {
  it("renders amount", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
          totalNetAmount={32}
          transactionType={TransactionType.Payment}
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
        <TransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
          totalNetAmount={32}
          transactionType={TransactionType.Payment}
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
        <TransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
          totalNetAmount={32}
          transactionType={TransactionType.Payment}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Total Amount")).toBeDefined();
    expect(screen.getByShadowText("$52.00")).toBeDefined();
  });

  it("renders remaining amount", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
          totalNetAmount={32}
          transactionType={TransactionType.Payment}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Remaining Amount")).toBeDefined();
    expect(screen.getByShadowText("$32.00")).toBeDefined();
  });

  it("does not render remaining amount for reversal transactions", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionAmountCard
          amount={50}
          feeAmount={2}
          totalAmount={52}
          totalNetAmount={32}
          transactionType={TransactionType.Reversal}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.queryByShadowText("Remaining Amount")
    ).not.toBeInTheDocument();
    expect(screen.queryByShadowText("$32.00")).not.toBeInTheDocument();
  });
});
