import BillDataProvider from "@/providers/BillDataProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import SuccessModal from "./SuccessModal";

describe("ScheduledPaymentSuccessModal", () => {
  it("renders modal", async () => {
    const message =
      "Your payment has been scheduled to be processed on 12/31/2050.";
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDataProvider>
          <SuccessModal open={false} futurePaymentDate="12/31/2050" />
        </BillDataProvider>
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowText(message)).toBeDefined();
    expect(screen.getByShadowText("Payment Scheduled")).toBeDefined();
  });
});
