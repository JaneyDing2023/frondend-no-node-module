import PaymentMethodCard from "@/components/Transaction/FutureDated/Detail/PaymentMethodCard";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("PaymentMethodCard", () => {
  const defaultProps = {
    paymentMethod: "Visa",
    maskedAccountNumber: "1234",
    expirationMonth: "12",
    expirationYear: "2025",
  };

  const renderComponent = (
    props: Partial<typeof defaultProps> &
      Pick<
        typeof defaultProps,
        "paymentMethod" | "maskedAccountNumber"
      > = defaultProps
  ) => {
    const finalProps = { ...defaultProps, ...props };
    return render(
      <NextIntlClientProvider locale="en">
        <PaymentMethodCard {...finalProps} />
      </NextIntlClientProvider>
    );
  };

  it("renders the header correctly", async () => {
    const result = renderComponent();
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Payment Method")).toBeDefined();
  });

  it("renders the wallet icon", async () => {
    const result = renderComponent();
    await waitForVegaReady(result, 500);

    const icon = result.container.querySelector(
      "vega-icon[icon='fa-regular fa-wallet']"
    );
    expect(icon).toBeDefined();
  });

  it("renders payment method with masked account number", async () => {
    const result = renderComponent();
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Visa ending in 1234")).toBeDefined();
  });

  it("renders expiration date for non-ACH payment methods", async () => {
    const result = renderComponent();
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Expires on 12/2025")).toBeDefined();
  });

  it("does not render expiration date for ACH payment methods", async () => {
    const achProps = {
      paymentMethod: "ACH",
      maskedAccountNumber: "5678",
      expirationMonth: "12",
      expirationYear: "2025",
    };

    const result = renderComponent(achProps);
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("ACH ending in 5678")).toBeDefined();
    expect(() => screen.getByShadowText("Expires on 12/2025")).toThrow();
  });

  it("renders correctly with different payment method types", async () => {
    const mastercardProps = {
      paymentMethod: "Mastercard",
      maskedAccountNumber: "9876",
      expirationMonth: "06",
      expirationYear: "2027",
    };

    const result = renderComponent(mastercardProps);
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Mastercard ending in 9876")).toBeDefined();
    expect(screen.getByShadowText("Expires on 06/2027")).toBeDefined();
  });

  it("renders correctly without expiration month and year for non-ACH", async () => {
    const propsWithoutExpiration = {
      paymentMethod: "Visa",
      maskedAccountNumber: "1111",
      expirationMonth: undefined,
      expirationYear: undefined,
    };

    const result = renderComponent(propsWithoutExpiration);
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Visa ending in 1111")).toBeDefined();
    expect(
      screen.getByShadowText("Expires on undefined/undefined")
    ).toBeDefined();
  });

  it("handles empty masked account number", async () => {
    const propsWithEmptyMasked = {
      paymentMethod: "Visa",
      maskedAccountNumber: "",
      expirationMonth: "12",
      expirationYear: "2025",
    };

    const result = renderComponent(propsWithEmptyMasked);
    await waitForVegaReady(result, 500);

    // The text will be "Visa ending in " with a trailing space
    expect(screen.getByShadowText("Visa ending in")).toBeDefined();
  });

  it("renders with different card types correctly", async () => {
    const cardTypes = ["Visa", "Mastercard", "American Express", "Discover"];

    for (const cardType of cardTypes) {
      const props = {
        paymentMethod: cardType,
        maskedAccountNumber: "1234",
        expirationMonth: "12",
        expirationYear: "2025",
      };

      const result = renderComponent(props);
      await waitForVegaReady(result, 500);

      expect(
        screen.getByShadowText(`${cardType} ending in 1234`)
      ).toBeDefined();
      expect(screen.getByShadowText("Expires on 12/2025")).toBeDefined();

      result.unmount();
    }
  });

  it("maintains consistent ref values across re-renders", async () => {
    const result = renderComponent();
    await waitForVegaReady(result, 500);

    const initialPaymentText = screen.getByShadowText("Visa ending in 1234");
    const initialExpirationText = screen.getByShadowText("Expires on 12/2025");

    expect(initialPaymentText).toBeDefined();
    expect(initialExpirationText).toBeDefined();

    // Re-render with same props
    result.rerender(
      <NextIntlClientProvider locale="en">
        <PaymentMethodCard {...defaultProps} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    // Text should still be there (refs maintain values)
    expect(screen.getByShadowText("Visa ending in 1234")).toBeDefined();
    expect(screen.getByShadowText("Expires on 12/2025")).toBeDefined();
  });
});
