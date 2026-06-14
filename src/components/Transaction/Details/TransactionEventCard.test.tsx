import TransactionEventCard from "@/components/Transaction/Details/TransactionEventCard";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("TransactionEventCard", () => {
  const event = {
    createDateUTC: "2025-01-31T18:00:00Z",
    elapsedTime: 46690,
    endpointUri:
      "http://10.71.198.122/SecurePayTester/WebServicePostHandler.svc",
    requestBody:
      '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">  <s:Body>    <DoDataPost xmlns="HPS.DataPostHandler">      <GUID></GUID>      <DataPostMode>DataOnly</DataPostMode>      <IsSuccessful>true</IsSuccessful>      <ErrorMessage></ErrorMessage>      <IsRealTimePayment>true</IsRealTimePayment>      <TransactionID>14</TransactionID>      <TransactionDateTime>2022-05-26T13:14:49.2580000-05:00</TransactionDateTime>      <BaseAmount>45.00</BaseAmount>      <FeeAmount>1.35</FeeAmount>      <TotalAmount>46.35</TotalAmount>      <AccountNumberLast4>4444</AccountNumberLast4>      <AccountType>MastercardCredit</AccountType>      <FirstName></FirstName>      <MiddleName></MiddleName>      <LastName></LastName>      <Address></Address>      <City></City>      <State></State>      <PostalCode></PostalCode>      <Country>US</Country>      <Phone></Phone>      <Email></Email>      <Token></Token>      <AccountHolderName>test</AccountHolderName>      <PaymentChannel>WebPortalPlus</PaymentChannel>      <BatchID></BatchID>      <BillData><Bill><BillTypeName>Tax Payments</BillTypeName><Identifier1>43645</Identifier1><Identifier2></Identifier2><Identifier3></Identifier3><Identifier4></Identifier4><Amount>45.00</Amount></Bill></BillData>    </DoDataPost>  </s:Body></s:Envelope>',
    responseBody:
      '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><DoDataPostResponse xmlns="HPS.DataPostHandler"><DoDataPostResult>Success</DoDataPostResult></DoDataPostResponse></s:Body></s:Envelope>',
    responseStatusCode: "OK",
    isSuccessful: true,
    responseErrorMessage: "",
  };

  it("renders the header", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionEventCard transactionEvent={event} transactionId={1} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Transaction Event Details")).toBeDefined();
  });

  it("renders the event type", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionEventCard transactionEvent={event} transactionId={1} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("DataPost")).toBeDefined();
  });

  it("renders the status", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionEventCard transactionEvent={event} transactionId={1} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Success")).toBeDefined();
  });

  // Need to figure out how to handle date time disparities between local and build servers
  // it("renders the sent date and time", async () => {
  //   const result = render(
  //     <NextIntlClientProvider locale="en">
  //       <TransactionEventCard transactionEvent={event} />
  //     </NextIntlClientProvider>
  //   );
  //   await waitForVegaReady(result, 500);

  //   expect(
  //     screen.getByShadowText("Sent on 01-31-2025 at 12:00:00 PM")
  //   ).toBeDefined();
  // });

  it("renders the response time", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionEventCard transactionEvent={event} transactionId={1} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("(46690ms response time)")).toBeDefined();
  });

  it("renders link button", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionEventCard transactionEvent={event} transactionId={1} />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("View Request/Response Details")
    ).toBeDefined();
  });
});
