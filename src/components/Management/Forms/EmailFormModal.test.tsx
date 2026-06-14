import EmailFormModal from "@/components/Management/Forms/EmailFormModal";
import { IMerchantBillTypeBase } from "@/types/billTypes";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/components/Payment/Receipt/Email/EmailInputForm", () => ({
  default: function EmailInputForm() {
    return <></>;
  },
}));

const billType: IMerchantBillTypeBase = {
  billTypeId: 1,
  isActive: true,
  isDefaultBillTypeForMerchant: false,
  name: "Bill Type 1",
  transactionTypeId: "",
  billTypeVersion: {
    billTypeVersionId: 1,
    paymentPlanEligible: true,
    autoPayEligible: true,
    notificationEligible: true,
    paymentsDisabled: false,
  },
};

vi.mock("@/app/api/EmailServiceActions", () => ({
  sendPrePrintContractEmail: vi.fn(),
}));

describe("EmailInputForm", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <EmailFormModal
          planType={PaymentPlanType.PaymentPlan}
          recurringPaymentDisplayName=""
          billType={billType}
          fileContent={""}
          open={true}
          setOpen={vi.fn()}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowText(`Email Form`)).toBeDefined();
  });
});
