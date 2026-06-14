import BillCard from "@/components/BillCard/BillCard";
import ManagePartialPaymentBillsHeader from "@/components/ManageBills/ManagePartialPaymentBillsHeader";
import { BillStatus, IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { differenceInDays, format } from "date-fns";
import { NextIntlClientProvider } from "next-intl";
import { negate } from "ramda";
import { screen } from "shadow-dom-testing-library";

describe("BillCard", () => {
  it("renders all bill information", async () => {
    const dueDate = "2024-08-01T00:00:00.000";
    const bill: IBill = {
      id: "1",
      billType: "Payment",
      billStatus: BillStatus.Unpaid,
      id1: "id1value",
      identifier1Label: "id1label",
      id2: "id2value",
      identifier2Label: "id2label",
      id3: "id3value",
      identifier3Label: "id3label",
      id4: "id4value",
      identifier4Label: "id4label",
      amount: "12",
      requiredAmount: "12",
      dueDate,
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <BillCard bill={bill} actionsSlot={<div>Action Buttons</div>} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    const dueDateOnly = format(dueDate, "MM/dd/yyyy");
    const expectedDueDate = `${dueDateOnly} (due ${negate(
      differenceInDays(dueDateOnly, format(new Date(), "MM/dd/yyyy"))
    )} days ago)`;

    expect(screen.getByShadowText("Unpaid")).toBeInTheDocument();
    expect(screen.getByShadowText("Payment")).toBeInTheDocument();
    expect(screen.getByShadowText("$12.00")).toBeInTheDocument();
    expect(screen.getByShadowText("id1label")).toBeInTheDocument();
    expect(screen.getByShadowText("id1value")).toBeInTheDocument();
    expect(screen.getByShadowText("id2label")).toBeInTheDocument();
    expect(screen.getByShadowText("id2value")).toBeInTheDocument();
    expect(screen.getByShadowText("id3label")).toBeInTheDocument();
    expect(screen.getByShadowText("id3value")).toBeInTheDocument();
    expect(screen.getByShadowText("id4label")).toBeInTheDocument();
    expect(screen.getByShadowText("id4value")).toBeInTheDocument();
    expect(screen.getByShadowText(expectedDueDate)).toBeInTheDocument();
    expect(screen.getByShadowText("Action Buttons")).toBeInTheDocument();
  });

  it("renders only bill information that has been supplied", async () => {
    const bill: IBill = {
      id: "1",
      billType: "Payment",
      billStatus: BillStatus.Unpaid,
      id1: "id1value",
      identifier1Label: "id1label",
      id2: "id2value",
      id3: "id3value",
      id4: "id4value",
      amount: "12",
      customAmount: "193",
      requiredAmount: "12",
      dueDate: "",
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <BillCard
          bill={bill}
          actionsSlot={<div>Action Buttons</div>}
          secondarySubTitleSlot={
            <ManagePartialPaymentBillsHeader
              bill={bill}
              updateBill={vitest.fn()}
            />
          }
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowText("Unpaid")).toBeInTheDocument();
    expect(screen.getByShadowText("Payment")).toBeInTheDocument();
    expect(result.container.querySelector("#customAmount")).toHaveValue(
      "193.00"
    );
    expect(screen.getByShadowText("id1label")).toBeInTheDocument();
    expect(screen.getByShadowText("id1value")).toBeInTheDocument();
    expect(screen.queryByShadowText("id2value")).toBeNull();
    expect(screen.queryByShadowText("id3value")).toBeNull();
    expect(screen.queryByShadowText("id4value")).toBeNull();
    expect(screen.getByShadowText("Action Buttons")).toBeInTheDocument();
  });

  it("renders remaining amount due", async () => {
    const bill: IBill = {
      id: "1",
      billType: "Payment",
      billStatus: BillStatus.PartiallyPaid,
      id1: "id1value",
      identifier1Label: "id1label",
      id2: "id2value",
      id3: "id3value",
      id4: "id4value",
      amount: "8",
      netAmountPaid: 4,
      requiredAmount: "12",
      dueDate: "",
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <BillCard bill={bill} actionsSlot={<div>Action Buttons</div>} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowText("$8.00")).toBeInTheDocument();
    expect(screen.getByShadowText("Partial")).toBeInTheDocument();
  });

  it("renders correct bill status", async () => {
    const bill: IBill = {
      id: "1",
      billType: "Payment",
      id1: "id1value",
      identifier1Label: "id1label",
      id2: "id2value",
      id3: "id3value",
      id4: "id4value",
      amount: "0",
      netAmountPaid: 12,
      requiredAmount: "12",
      billStatus: BillStatus.Paid,
      dueDate: "",
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillCard bill={bill} actionsSlot={<div>Action Buttons</div>} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(screen.getByShadowText("Paid")).toBeInTheDocument();
  });
});
