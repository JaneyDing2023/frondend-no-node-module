import BillCard from "@/components/BillCard/BillCard";
import BillDataProvider from "@/providers/BillDataProvider";
import { IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
/*
    Setup
 */
const bill: IBill = {
  id: "1",
  amount: 12,
  billType: "Test Bill Type",
  id1: "TEST ID 1",
  id2: "",
  id3: "",
  id4: "",
  dueDate: "",
  identifier1Label: "Invoice Number",
  id1IsSearchOnly: false,
  id2IsSearchOnly: false,
  id3IsSearchOnly: false,
  id4IsSearchOnly: false,
};

describe("MultiBillCard", () => {
  it("renders populated card", async () => {
    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <BillDataProvider>
            <BillCard bill={bill} actionsSlot={<></>} />
          </BillDataProvider>
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.getByShadowText("Invoice Number")).toBeDefined();
  });
});
