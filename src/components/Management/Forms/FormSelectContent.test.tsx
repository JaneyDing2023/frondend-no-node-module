import FormSelectContent from "@/components/Management/Forms/FormSelectContent";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

// Mock the API actions
const mockgetPaymentPlanEligibleBillTypes = vi.fn();

vi.mock("@/app/api/BillTypeActions", () => ({
  getPaymentPlanEligibleBillTypes: (...args: unknown[]) =>
    mockgetPaymentPlanEligibleBillTypes(...args),
}));

vi.mock("@/components/Management/Forms/FormViewer", () => ({
  default: function FormViewer() {
    return <></>;
  },
}));

describe("FormSelectContent", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <FormSelectContent
          merchantConfigurations={{
            paymentPlanContractTemplateID: 0,
            recurringPaymentContractTemplateID: 0,
            allowPaymentPlans: true,
            allowRecurringPayments: true,
          }}
          recurringPaymentDisplayName=""
          billTypes={[]}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowText(`Select Form`)).toBeDefined();
  });
});
