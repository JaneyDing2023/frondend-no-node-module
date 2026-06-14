import ReversalDetails from "@/components/Transaction/Reversal/ReversalDetails";
import { ITransactionReversalBill } from "@/components/Transaction/Reversal/TransactionReversal.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/components/Transaction/Reversal/BillReversalRow", () => ({
  default: function BillReversalRow({
    bill,
  }: {
    bill: ITransactionReversalBill;
  }) {
    return <div>{`mock row of ${bill.billTypeName} = ${bill.amount}`}</div>;
  },
}));

describe("ReversalDetails", () => {
  it("renders header and subheader with appropriate reversal type and a single bill", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalDetails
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
          defaultReason=""
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Refund Details")).toBeInTheDocument();
    expect(
      screen.getByShadowText("Note a reason for refund this transaction.")
    ).toBeInTheDocument();
  });

  it("renders subheader with appropriate reversal type and a multiple bill message", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalDetails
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
            {
              id: "bill2",
              amount: 53,
              amountToRefund: "0",
              billTypeName: "Bill Type 1",
              id1: "Test",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          defaultReason=""
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Refund Details")).toBeInTheDocument();
    expect(
      screen.getByShadowText(
        "Note a reason for refund this transaction, and assign refund amounts to each bill."
      )
    ).toBeInTheDocument();
  });

  it("renders reason input with default value", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalDetails
          baseAmountToRefund={12}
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
          defaultReason="This is a test"
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Reason for Refund")).toHaveValue(
      "This is a test"
    );
  });

  it("renders bills section", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalDetails
          baseAmountToRefund={12}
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
              amountToRefund: "0",
              billTypeName: "Tax Payment",
              id1: "Test",
              id2: "",
              id3: "",
              id4: "",
            },
          ]}
          defaultReason=""
          reversalTypeName="Refund"
          showBillsSection={true}
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Total Refund Amount")).toBeInTheDocument();
    expect(screen.getByShadowText("$12.00")).toBeInTheDocument();
    expect(
      screen.getByShadowText("mock row of Bill Type 1 = 25")
    ).toBeInTheDocument();
    expect(
      screen.getByShadowText("mock row of Tax Payment = 53")
    ).toBeInTheDocument();
    expect(screen.getByShadowText("Refund amount remaining to apply to bills"));
    expect(screen.getByShadowText("$7.00")).toBeInTheDocument();
  });

  it("renders supplied footer", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <ReversalDetails
          baseAmountToRefund={12}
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
          defaultReason=""
          reversalTypeName="Refund"
          showBillsSection={false}
          footer={<div>footer</div>}
          onSubmit={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("footer")).toBeInTheDocument();
  });
});
