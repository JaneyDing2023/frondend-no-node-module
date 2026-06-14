import AuthorizationCard from "@/components/Transaction/Details/AuthorizationCard";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { IAuthorization } from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("AuthorizationCard", () => {
  const authorization = {
    authorizationType: AuthorizationType.Base,
    paymentMethod: PaymentMethod.VISACredit,
    authCode: "048593",
    referenceNumber: "1732136689",
    gatewayBatchID: "40422",
    gateway: Gateway.ACHGateway,
    batchCloseDate: "2025-01-30T12:00:00Z",
    maskedAccountNumber: "4448",
    avsResultText: "AVS Not Requested.",
    cvvResultText: "Match.",
  };

  it("renders Header", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Authorization")).toBeDefined();
  });

  it("renders not closed when batch close date is null", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={{} as IAuthorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Batch not closed")).toBeDefined();
  });

  // Need to figure out how to handle date time disparities between local and build servers
  // it("renders batch close date", async () => {
  //   const result = render(
  //     <NextIntlClientProvider locale="en">
  //       <AuthorizationCard authorization={authorization} />
  //     </NextIntlClientProvider>
  //   );
  //   await waitForVegaReady(result, 500);

  //   expect(
  //     screen.getByShadowText("Closed 01-30-2025 at 06:00:00AM")
  //   ).toBeDefined();
  // });

  it("renders auth type chip", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Base")).toBeDefined();
  });

  it("renders reference number", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Reference No. 1732136689")).toBeDefined();
  });

  it("renders auth code", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Auth Code 048593")).toBeDefined();
  });

  it("renders batch id", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Batch #40422")).toBeDefined();
  });

  it("renders avs response", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("AVS Not Requested.")).toBeDefined();
  });

  it("renders cvv response", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Match.")).toBeDefined();
  });

  it("renders payment method", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <AuthorizationCard authorization={authorization} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("VISA Credit ending in 4448")).toBeDefined();
  });
});
