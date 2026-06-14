import BillSearchHeader from "@/components/BillSearchHeader/BillSearchHeader";
import ManageBills from "@/components/ManageBills/ManageBills";
import BillDataProvider from "@/providers/BillDataProvider";
import { Timezone } from "@/types/enums/Timezone";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/app/api/CustomerActions", () => ({
  getCustomerByMerchantCustomerId: vi.fn(),
}));

describe("ManageBills", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataProvider>
          <BillSearchHeader>
            <ManageBills
              merchantConfigurations={{
                allowBillAmountToBeEdited: false,
                allowBillOverpayment: false,
                isAcceptingBlindPayments: true,
                localTimeZone: Timezone.Central,
                maxPaymentAmount: 100,
                minPaymentAmount: 0,
                multipleBillPaymentsAllowed: false,
                l2DataEnabled: false,
              }}
            >
              <div>children</div>
            </ManageBills>
          </BillSearchHeader>
        </BillDataProvider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Manage Bills")).toBeDefined();
  });
});
