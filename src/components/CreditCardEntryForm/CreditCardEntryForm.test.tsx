import CreditCardEntryForm from "@/components/CreditCardEntryForm/CreditCardEntryForm";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const renderComponentToTest = () =>
  render(
    <CreditCardEntryForm
      cardNumber=""
      expirationDate={"2024-01-01T00:00:00"}
      isDefault={false}
      nameOnAccount=""
      americanExpressIsAccepted={true}
      discoverIsAccepted={true}
      masterCardIsAccepted={true}
      visaIsAccepted={true}
    />
  );

vi.mock("@/components/ExpirationDate/ExpirationDate", () => ({
  default: () => {
    return <></>;
  },
}));

describe("CreditCardEntryForm", () => {
  it("renders name on card", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowLabelText("Name on Card")).toBeDefined();
  });

  it("renders credit card number", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowLabelText("Credit Card Number")).toBeDefined();
  });

  it("renders default checkbox", async () => {
    const result = renderComponentToTest();

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector(`vega-checkbox[id="isDefault"]`)
    ).toBeDefined();
  });
});
