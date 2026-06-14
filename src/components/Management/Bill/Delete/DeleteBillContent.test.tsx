import DeleteBillContent from "@/components/Management/Bill/Delete/DeleteBillContent";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

vi.mock("@/app/api/BillActions", () => ({
  deleteBill: vi.fn(),
}));

describe("DeleteBillContent", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <DeleteBillContent
          onDone={vi.fn()}
          step={0}
          setStep={vi.fn()}
          setAllComplete={vi.fn()}
          setHeader={vi.fn()}
          setSubHeader={vi.fn()}
          onCancel={vi.fn()}
          setShowCloseButton={vi.fn()}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(
      screen.getAllByShadowText("Are you sure you want to delete this bill?")
    ).toBeDefined();
  });
});
