import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import FailedModal from "./FailedModal";

describe("ScheduledFailedModal", () => {
  it("renders modal", async () => {
    const errorMessage = "Error Processing Base DECLINED";
    const result = render(
      <NextIntlClientProvider locale="en">
        <FailedModal
          open={false}
          message={errorMessage}
          onTryAgain={vi.fn()}
          onBack={vi.fn()}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowText("Payment Scheduling Error")).toBeDefined();
    expect(
      screen.getByShadowText(`Message Received: ${errorMessage}`)
    ).toBeDefined();
    expect(
      screen.getByShadowText("The payment method was declined.")
    ).toBeDefined();
  });
});
