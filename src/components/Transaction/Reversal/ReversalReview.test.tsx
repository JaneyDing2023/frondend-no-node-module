import ReversalReview from "@/components/Transaction/Reversal/ReversalReview";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("ReversalReview", () => {
  it("renders header and subheader with appropriate reversal type and a single bill", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={2}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={false}
          feeAmountToRefund={2}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("Review Refund Information")
    ).toBeInTheDocument();
    expect(
      screen.getByShadowText(
        `Review the information you've entered. If everything looks correct, select "Refund Transaction" to complete this action.`
      )
    ).toBeInTheDocument();
  });

  it("renders same amount for base and total when merchant does not charge fees", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={7}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={false}
          feeAmountToRefund={0}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Base Amount Refunded")).toBeInTheDocument();
    expect(screen.getByShadowText("Total Refunded Amount")).toBeInTheDocument();
    expect(screen.getAllByShadowText("$7.00")).toHaveLength(2);
  });

  it("renders base and total amounts", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={7}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={true}
          feeAmountToRefund={2}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Base Amount Refunded")).toBeInTheDocument();
    expect(screen.getByShadowText("$7.00")).toBeInTheDocument();
    expect(screen.getByShadowText("Total Refunded Amount")).toBeInTheDocument();
    expect(screen.getByShadowText("$9.00")).toBeInTheDocument();
  });

  it("renders bill information when there is more than one bill", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={7}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
            {
              id: "bill2",
              amount: 53,
              amountToRefund: "2",
              billTypeName: "Tax Payment",
              id1: "Test",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={false}
          feeAmountToRefund={1}
          reversalTypeName="Refund"
          showBillsSection={true}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.queryByShadowText("Bill Type 1 Refunded")
    ).toBeInTheDocument();
    expect(screen.queryByShadowText("$5.00")).toBeInTheDocument();
    expect(
      screen.queryByShadowText("Tax Payment Refunded")
    ).toBeInTheDocument();
    expect(screen.queryByShadowText("$2.00")).toBeInTheDocument();
  });

  it("renders fee label and amount when merchant charges fees", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={2}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={true}
          feeAmountToRefund={1}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Fee Amount Refunded")).toBeInTheDocument();
    expect(screen.queryByShadowText("$1.00")).toBeInTheDocument();
  });

  it("does not render fee label or amount when merchant does not charge fees", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={2}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={false}
          feeAmountToRefund={1}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Fee Amount Refunded")).toBeNull();
    expect(screen.queryByShadowText("$1.00")).toBeNull();
  });

  it("renders supplied footer", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalReview
          baseAmountToRefund={2}
          bills={[
            {
              id: "bill1",
              amount: 25,
              amountToRefund: "5",
              billTypeName: "Bill Type 1",
              id1: "",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          chargeFees={false}
          feeAmountToRefund={1}
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("footer")).toBeInTheDocument();
  });
});
