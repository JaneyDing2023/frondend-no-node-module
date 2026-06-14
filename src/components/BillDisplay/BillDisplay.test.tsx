import BillDisplay from "@/components/BillDisplay/BillDisplay";
import { BillStatus, IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { differenceInDays, format } from "date-fns";
import { NextIntlClientProvider } from "next-intl";
import { negate } from "ramda";
import { screen } from "shadow-dom-testing-library";

const singleBill: IBill = {
  id: "1",
  identifier1Label: "Invoice Number",
  id2: "2",
  identifier2Label: "PO Box",
  id3: "3",
  identifier3Label: "Sleep Number",
  id4: "4",
  identifier4Label: "Pin",
  billTypeId: "1",
  billType: "Bill Type 1",
  amount: 5.0,
  dueDate: "05/05/2024",
  id1: "123456",
  id1IsSearchOnly: false,
  id2IsSearchOnly: false,
  id3IsSearchOnly: false,
  id4IsSearchOnly: false,
  billStatus: BillStatus.Unpaid,
};

const renderComponentToTest = () =>
  render(
    <NextIntlClientProvider locale="en">
      <BillDisplay bill={singleBill} />
    </NextIntlClientProvider>
  );

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomerByMerchantCustomerId: vi.fn(),
}));

describe("Bill Display", () => {
  it("renders bill data", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Bill Type 1")).toBeDefined();
    expect(screen.getByShadowText("123456")).toBeDefined();
    expect(screen.getByShadowText("2")).toBeDefined();
    expect(screen.getByShadowText("3")).toBeDefined();
    expect(screen.getByShadowText("4")).toBeDefined();
    expect(screen.getByShadowText("Total Amount")).toBeDefined();
    expect(screen.getByShadowText("Remaining Amount")).toBeDefined();
  });

  it("renders due date", async () => {
    const result = renderComponentToTest();
    const dueDate = `${format(singleBill.dueDate, "MM/dd/yyyy")} (due ${negate(
      differenceInDays(singleBill.dueDate, new Date())
    )} days ago)`;

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(dueDate)).toBeDefined();
  });

  it("renders bill type labels", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText(singleBill.identifier1Label ?? "")
    ).toBeDefined();
    expect(
      screen.getByShadowText(singleBill.identifier2Label ?? "")
    ).toBeDefined();
    expect(
      screen.getByShadowText(singleBill.identifier3Label ?? "")
    ).toBeDefined();
    expect(
      screen.getByShadowText(singleBill.identifier4Label ?? "")
    ).toBeDefined();
  });
});
