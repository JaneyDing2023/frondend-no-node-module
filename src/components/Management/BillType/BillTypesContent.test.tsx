import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import BillTypesContent from "./BillTypesContent";

const billType: IMerchantBillTypeBase = {
  billTypeId: 1,
  name: "Test Bill Type",
  isActive: true,
  isDefaultBillTypeForMerchant: false,
  transactionTypeId: "Payment",
  billTypeVersion: {
    billTypeVersionId: 1,
    paymentPlanEligible: true,
    autoPayEligible: true,
    notificationEligible: true,
    paymentsDisabled: false,
  },
};

describe("BillTypesContent", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillTypesContent billTypes={[billType]} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowText("Bill Types")).toBeDefined();
    expect(
      screen.getAllByShadowText(
        "Create or edit bill types your merchants offer."
      )
    ).toBeDefined();
  });
  it("renders bill type name", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillTypesContent billTypes={[billType]} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(result.container.querySelector(billType.name)).toBeDefined();
  });
});
