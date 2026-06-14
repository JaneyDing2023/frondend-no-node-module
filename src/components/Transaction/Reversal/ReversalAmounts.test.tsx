import ReversalAmounts from "@/components/Transaction/Reversal/ReversalAmounts";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("ReversalAmounts", () => {
  it("renders header with appropriate reversal type", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={false}
          chargeFees={true}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Refund Amounts")).toBeInTheDocument();
  });

  it("renders correct labels with appropriate reversal type", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={true}
          chargeFees={true}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Base Amount Refund")).toBeInTheDocument();
    expect(screen.getByShadowText("Fee Amount Refund")).toBeInTheDocument();
    expect(screen.getByShadowText("Total Refund Amount")).toBeInTheDocument();
  });

  it("renders correct input amounts", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={true}
          chargeFees={true}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(result.container.querySelector("#baseAmount")).toHaveValue("2.00");
    expect(result.container.querySelector("#feeAmount")).toHaveValue("1.00");
  });

  it("renders amounts as labels when partial reversal is not allowed", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={false}
          chargeFees={true}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("$2.00")).toBeInTheDocument();
    expect(screen.getByShadowText("$1.00")).toBeInTheDocument();
  });

  it("renders fee amount as pending when dynamic fee reversal not allowed", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={false}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={true}
          chargeFees={true}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Pending...")).toBeInTheDocument();
  });

  it("does not render fee label or amount when merchant does not charge fees", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={true}
          chargeFees={false}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Fee Amount Refund")).toBeNull();
    expect(screen.queryByShadowText("$1.00")).toBeNull();
    expect(result.container.querySelector("#feeAmount")).toBeNull();
  });

  it("renders supplied footer", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalAmounts
          allowsDynamicFeeRefunds={true}
          baseAmount={25}
          baseAmountToRefund="2"
          canBePartiallyReversed={true}
          chargeFees={false}
          feeAmount={3}
          feeAmountToRefund="1"
          reversalTypeName="Refund"
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("footer")).toBeInTheDocument();
  });
});
