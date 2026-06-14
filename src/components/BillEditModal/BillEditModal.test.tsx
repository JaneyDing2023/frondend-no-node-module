import BillEditModal from "@/components/BillEditModal/BillEditModal";
import BillDataProvider from "@/providers/BillDataProvider";
import { IBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const singleBill: IBill = {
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

describe("BillEditModal", () => {
  it("renders modal", async () => {
    await act(async () => {
      const result = render(
        <BillDataProvider>
          <BillEditModal
            open={false}
            onClose={vi.fn()}
            bill={singleBill}
            canEditAmount={false}
          />
        </BillDataProvider>
      );

      await waitForVegaReady(result, 1000);
    });

    expect(screen.getByShadowText("Edit Bill")).toBeDefined();
    expect(
      screen.getByShadowText("Edit a bill to pay instantly.")
    ).toBeDefined();
  });
});
