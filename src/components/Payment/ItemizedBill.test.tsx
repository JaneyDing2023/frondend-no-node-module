import ItemizedBill from "@/components/Payment/ItemizedBill";
import { BillDataContext } from "@/providers/BillDataProvider";
import { IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

const bill: IBill = {
  id: "1",
  billTypeId: "1",
  billType: "Bill Type 1",
  amount: 5.0,
  dueDate: "05/05/2024",
  id1: "123456",
  id1IsSearchOnly: false,
  id2IsSearchOnly: false,
  id3IsSearchOnly: false,
  id4IsSearchOnly: false,
};

describe("ItemizedBill", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataContext.Provider
          value={{ billData: [bill], setBillData: () => {} }}
        >
          <ItemizedBill
            buttonIdText="bill"
            submitPaymentButtonText="Pay Bill"
            chargeConvenienceFee={true}
            payButtonDisabled={false}
            cancelButtonDisabled={false}
            convenienceFeeLabel="Fee"
          />
        </BillDataContext.Provider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Itemized Bill")).toBeDefined();
  });
  it("renders correct amounts", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataContext.Provider
          value={{ billData: [bill], setBillData: () => {} }}
        >
          <ItemizedBill
            buttonIdText="bill"
            submitPaymentButtonText="Pay Bill"
            chargeConvenienceFee={true}
            amount={100}
            convenienceFeeAmount={20}
            payButtonDisabled={false}
            cancelButtonDisabled={false}
            convenienceFeeLabel="Convenience Fee"
          />
        </BillDataContext.Provider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText(`Convenience Fee`)).toBeDefined();
    expect(screen.getByText(`$100.00`)).toBeDefined();
    expect(screen.getByText(`$20.00`)).toBeDefined();
    expect(screen.getByText(`$120.00`)).toBeDefined();
  });
  it("renders pending", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataContext.Provider
          value={{ billData: [bill], setBillData: () => {} }}
        >
          <ItemizedBill
            buttonIdText="bill"
            submitPaymentButtonText="Pay Bill"
            chargeConvenienceFee={true}
            convenienceFeeAmount={undefined}
            payButtonDisabled={false}
            cancelButtonDisabled={false}
            convenienceFeeLabel="Convenience Fee"
          />
        </BillDataContext.Provider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByText(`Convenience Fee`)).toBeDefined();
    expect(screen.queryByText("Pending")).toBeDefined();
  });
  it("renders no convenience fee Itemized Bill", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataContext.Provider
          value={{ billData: [bill], setBillData: () => {} }}
        >
          <ItemizedBill
            buttonIdText="bill"
            submitPaymentButtonText="Pay Bill"
            chargeConvenienceFee={false}
            payButtonDisabled={false}
            cancelButtonDisabled={false}
            convenienceFeeLabel="Convenience Fee"
          />
        </BillDataContext.Provider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByText("Convenience Fee")).toBeNull();
    expect(
      screen.queryByText("Calculated after Payment Type Selection")
    ).toBeNull();
  });
});
