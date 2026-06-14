import BillDataProvider from "@/providers/BillDataProvider";
import { BillStatus, IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import SingleBillLookupBillCard from "./SingleBillLookupBillCard";

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomerByMerchantCustomerId: vi.fn()
}));

describe("SingleBillLookupBillCard", () => {
  it("renders customAmount", async () => {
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
      customAmount: "193",
      requiredAmount: "12",
      dueDate,
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataProvider>
          <SingleBillLookupBillCard
            defaultBill={bill}
            onPayNowClick={vi.fn()}
            canEditAmount={true}
          />
        </BillDataProvider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(result.container.querySelector("#customAmount")).toHaveValue("193.00");
  });

  it("does not render customAmount", async () => {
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
      customAmount: "10",
      requiredAmount: "12",
      dueDate,
      id1IsSearchOnly: false,
      id2IsSearchOnly: false,
      id3IsSearchOnly: false,
      id4IsSearchOnly: false,
    };

    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataProvider>
          <SingleBillLookupBillCard
            defaultBill={bill}
            onPayNowClick={vi.fn()}
            canEditAmount={false}
          />
        </BillDataProvider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 5000);

    expect(
      result.container.querySelector("#customAmount")
    ).not.toBeInTheDocument();
  });
});
