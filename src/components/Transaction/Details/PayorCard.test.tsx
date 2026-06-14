import PayorCard from "@/components/Transaction/Details/PayorCard";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("PayorCard", () => {
  const payor = {
    firstName: "Test",
    lastName: "Payor",
    middleName: "A",
    address: "111 Street",
    city: "Alamo",
    state: "TX",
    country: "US",
    postalCode: "12345",
    emailAddress: "test.payor@example.com",
    phoneNumber: "+1 (800) 555-5555",
    phoneNumberRegionCode: "US",
  };

  it("renders header", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("Customer Contact and Address")
    ).toBeDefined();
  });

  it("renders payor name", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Test Payor")).toBeDefined();
  });

  it("renders phone number", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("+1 (800) 555-5555")).toBeDefined();
  });

  it("renders email address", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("test.payor@example.com")).toBeDefined();
  });

  it("renders address", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("111 Street")).toBeDefined();
  });

  it("renders city, state, and postal code", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorCard payor={payor} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Alamo, TX 12345")).toBeDefined();
  });
});
