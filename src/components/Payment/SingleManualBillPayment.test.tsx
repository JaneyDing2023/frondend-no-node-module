import SingleManualBillPayment from "@/components/Payment/SingleManualBillPayment";
import BillDataProvider from "@/providers/BillDataProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/app/api/BillTypeActions", () => ({
  getBillTypeVersion: vi.fn(),
  getPaymentBillTypes: vi.fn(),
}));

vi.mock(
  "@/app/api/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    getMinMaxAmountConfigurations: vi.fn(),
  })
);

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomer: vi.fn(),
  getCustomers: vi.fn(),
}));

describe("SingleManualBillPayment", () => {
  it("renders SingleManualBillPayment", async () => {
    await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en">
          <BillDataProvider>
            <SingleManualBillPayment
              renderHeader={vi.fn()}
              setModalState={vi.fn().mockReturnValue(true)}
            />
          </BillDataProvider>
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(
      screen.getAllByShadowText("Mocked TransactionBillEntry")
    ).toBeDefined();
  });
});
