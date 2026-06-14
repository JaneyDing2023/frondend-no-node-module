import MultiManualBillPayment from "@/components/Payment/MultiManualBillPayment";
import BillDataProvider from "@/providers/BillDataProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("MultiManualBillPayment", () => {
  it("renders MultiManualBillPayment", async () => {
    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <BillDataProvider>
            <MultiManualBillPayment
              renderHeader={vi.fn()}
              setModalState={vi.fn().mockReturnValue(true)}
            />
          </BillDataProvider>
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.queryAllByShadowLabelText(`Add Bill`)).toBeDefined();
  });
});
