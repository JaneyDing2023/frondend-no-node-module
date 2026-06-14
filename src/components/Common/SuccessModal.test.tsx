import SuccessModal from "@/components/Common/SuccessModal";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("SuccessModal", () => {
  it("renders modal", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <SuccessModal
          open={false}
          headerPrimary={"Payment Processed"}
          headerSecondary={"Your payment has been processed successfully."}
          cardSubTitle={""}
          iconAltText={""}
          footer={<></>}
          setClose={vi.fn()}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(
      screen.getByShadowText("Your payment has been processed successfully.")
    ).toBeDefined();
    expect(screen.getByShadowText("Payment Processed")).toBeDefined();
  });
});
