import TransactionHeader from "@/components/Transaction/Details/TransactionHeader";
import { Application } from "@/types/enums/Application";
import { TransactionType } from "@/types/enums/TransactionType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("TransactionHeader", () => {
  it("renders the header", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionHeader
          transactionId={9710632}
          transactionDate="2025-02-06T12:32:42Z"
          transactionType={TransactionType.Reversal}
          application={Application.Unassigned}
          createByUserName={""}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Transaction")).toBeDefined();
  });

  it("renders the transaction id", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionHeader
          transactionId={9710632}
          transactionDate="2025-02-06T12:32:42Z"
          transactionType={TransactionType.Reversal}
          application={Application.Unassigned}
          createByUserName={""}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("9710632")).toBeDefined();
  });

  // Need to figure out how to handle date time disparities between local and build servers
  // it("renders the transaction date", async () => {
  //   const result = render(
  //     <NextIntlClientProvider locale="en">
  //       <TransactionHeader
  //         transactionId={9710632}
  //         transactionDate="2025-02-06T12:32:42Z"
  //         transactionType={TransactionType.PaymentReversal}
  //       />
  //     </NextIntlClientProvider>
  //   );
  //   await waitForVegaReady(result, 500);

  //   expect(
  //     screen.getByShadowText("Processed on 02-06-2025 at 6:32:42 AM")
  //   ).toBeDefined();
  // });
});
