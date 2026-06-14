import BillDetailCard from "@/components/Transaction/Common/BillDetailCard/BillDetailCard";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("BillDetailCard", () => {
  const billTransaction = {
    billTypeName: "Bill Type 1",
    id1Label: "Parcel Number",
    id1: "800009182",
    id2Label: "Customer Name",
    id2: "Janna Doe",
    id3Label: "Property Type",
    id3: "Residential",
    id4Label: "Location",
    id4: "Silverwood",
    amount: 30,
    netAmount: 20,
  };

  it("renders bill type name", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Bill Type 1")).toBeDefined();
  });

  it("renders bill amount as currency", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("$30.00")).toBeDefined();
  });

  it("renders ID1 label and value", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Parcel Number")).toBeDefined();
    expect(screen.getByShadowText("800009182")).toBeDefined();
  });

  it("renders ID2 label and value", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Customer Name")).toBeDefined();
    expect(screen.getByShadowText("Janna Doe")).toBeDefined();
  });

  it("renders ID3 label and value", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Property Type")).toBeDefined();
    expect(screen.getByShadowText("Residential")).toBeDefined();
  });

  it("renders ID4 label and value", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillDetailCard billTransaction={billTransaction} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Location")).toBeDefined();
    expect(screen.getByShadowText("Silverwood")).toBeDefined();
  });
});
