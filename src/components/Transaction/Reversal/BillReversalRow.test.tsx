import BillReversalRow from "@/components/Transaction/Reversal/BillReversalRow";
import { ITransactionReversalBill } from "@/components/Transaction/Reversal/TransactionReversal.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("BillReversalRow", () => {
  it("renders bill type name and amount", async () => {
    const setAmounts = (value: ITransactionReversalBill[]) => value;
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillReversalRow
          bill={{
            id: "bill1",
            amount: 25,
            amountToRefund: "5",
            billTypeName: "Bill Type 1",
            id1: "",
            id2: "",
            id3: "",
            id4: "",
          }}
          index={0}
          value="25"
          setAmounts={() => setAmounts}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Bill Type 1 = $25.00")).toBeInTheDocument();
  });

  it("renders input set to bill's amount", async () => {
    const setAmounts = (value: ITransactionReversalBill[]) => value;
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillReversalRow
          bill={{
            id: "bill1",
            amount: 25,
            amountToRefund: "5",
            billTypeName: "Bill Type 1",
            id1: "",
            id2: "",
            id3: "",
            id4: "",
          }}
          index={0}
          value="25"
          setAmounts={() => setAmounts}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowDisplayValue("25")).toBeInTheDocument();
  });
});
