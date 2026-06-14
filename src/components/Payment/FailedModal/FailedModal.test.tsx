import { BillDataContext } from "@/providers/BillDataProvider";
import { IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import FailedModal from "./FailedModal";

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

describe("FailedModal", () => {
  it("renders modal", async () => {
    const errorMessage = "Error Processing Base DECLINED";
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataContext.Provider
          value={{
            billData: [bill],
            setBillData: () => {},
          }}
        >
          <FailedModal
            open={false}
            message={errorMessage}
            onTryAgain={vi.fn()}
            onBack={vi.fn()}
          />
        </BillDataContext.Provider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText(`Message Received: ${errorMessage}`)
    ).toBeDefined();
    expect(
      screen.getByShadowText("The payment method was declined.")
    ).toBeDefined();
  });
});
