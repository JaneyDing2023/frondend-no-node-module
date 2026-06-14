import TransactionDatapostContent from "@/components/Transaction/Datapost/TransactionDatapostContent";
import { Application } from "@/types/enums/Application";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { TransactionType } from "@/types/enums/TransactionType";
import { TransactionDetailResponse } from "@/types/Transaction.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

describe("TransactionDatapostContent", () => {
  const successfulResponse: TransactionDetailResponse = {
    isSuccessful: true,
    transaction: {
      transactionId: 9710632,
      originalTransactionId: null,
      transactionDate: "2025-01-30T12:00:00Z",
      transactionType: TransactionType.Payment,
      billTransactions: [
        {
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
          netAmount: null,
        },
      ],
      amount: 30,
      feeAmount: 3.3,
      totalAmount: 33.3,
      payor: {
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
      },
      authorizations: [
        {
          authorizationType: AuthorizationType.Base,
          paymentMethod: PaymentMethod.VISACredit,
          authCode: "048593",
          referenceNumber: "1732136689",
          gatewayBatchID: "40422",
          batchCloseDate: "2025-01-30T12:00:00Z",
          maskedAccountNumber: "4448",
          avsResultText: "AVS Not Requested.",
          cvvResultText: "Match.",
          gateway: Gateway.POSGateway,
        },
        {
          authorizationType: AuthorizationType.Fee,
          paymentMethod: PaymentMethod.VISACredit,
          authCode: "048593",
          referenceNumber: "1732136689",
          gatewayBatchID: "40422",
          batchCloseDate: "2025-01-30T12:00:00Z",
          maskedAccountNumber: "4448",
          avsResultText: "AVS Not Requested.",
          cvvResultText: "Match.",
          gateway: Gateway.POSGateway,
        },
      ],
      transactionEvents: [
        {
          createDateUTC: "2025-01-31T09:00:00Z",
          elapsedTime: 46690,
          endpointUri:
            "http://10.71.198.122/SecurePayTester/WebServicePostHandler.svc",
          requestBody:
            '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">  <s:Body>    <DoDataPost xmlns="HPS.DataPostHandler">      <GUID></GUID>      <DataPostMode>DataOnly</DataPostMode>      <IsSuccessful>true</IsSuccessful>      <ErrorMessage></ErrorMessage>      <IsRealTimePayment>true</IsRealTimePayment>      <TransactionID>14</TransactionID>      <TransactionDateTime>2022-05-26T13:14:49.2580000-05:00</TransactionDateTime>      <BaseAmount>45.00</BaseAmount>      <FeeAmount>1.35</FeeAmount>      <TotalAmount>46.35</TotalAmount>      <AccountNumberLast4>4444</AccountNumberLast4>      <AccountType>MastercardCredit</AccountType>      <FirstName></FirstName>      <MiddleName></MiddleName>      <LastName></LastName>      <Address></Address>      <City></City>      <State></State>      <PostalCode></PostalCode>      <Country>US</Country>      <Phone></Phone>      <Email></Email>      <Token></Token>      <AccountHolderName>test</AccountHolderName>      <PaymentChannel>WebPortalPlus</PaymentChannel>      <BatchID></BatchID>      <BillData><Bill><BillTypeName>Tax Payments</BillTypeName><Identifier1>43645</Identifier1><Identifier2></Identifier2><Identifier3></Identifier3><Identifier4></Identifier4><Amount>45.00</Amount></Bill></BillData>    </DoDataPost>  </s:Body></s:Envelope>',
          responseBody:
            '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><DoDataPostResponse xmlns="HPS.DataPostHandler"><DoDataPostResult>Success</DoDataPostResult></DoDataPostResponse></s:Body></s:Envelope>',
          responseStatusCode: "OK",
          responseErrorMessage: null,
          isSuccessful: true,
        },
        {
          createDateUTC: "2025-01-31T08:00:00Z",
          elapsedTime: 58745,
          endpointUri:
            "http://10.71.198.122/SecurePayTester/WebServicePostHandler.svc",
          requestBody:
            '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">  <s:Body>    <DoDataPost xmlns="HPS.DataPostHandler">      <GUID></GUID>      <DataPostMode>DataOnly</DataPostMode>      <IsSuccessful>true</IsSuccessful>      <ErrorMessage></ErrorMessage>      <IsRealTimePayment>true</IsRealTimePayment>      <TransactionID>14</TransactionID>      <TransactionDateTime>2022-05-26T13:14:49.2580000-05:00</TransactionDateTime>      <BaseAmount>45.00</BaseAmount>      <FeeAmount>1.35</FeeAmount>      <TotalAmount>46.35</TotalAmount>      <AccountNumberLast4>4444</AccountNumberLast4>      <AccountType>MastercardCredit</AccountType>      <FirstName></FirstName>      <MiddleName></MiddleName>      <LastName></LastName>      <Address></Address>      <City></City>      <State></State>      <PostalCode></PostalCode>      <Country>US</Country>      <Phone></Phone>      <Email></Email>      <Token></Token>      <AccountHolderName>test</AccountHolderName>      <PaymentChannel>WebPortalPlus</PaymentChannel>      <BatchID></BatchID>      <BillData><Bill><BillTypeName>Tax Payments</BillTypeName><Identifier1>43645</Identifier1><Identifier2></Identifier2><Identifier3></Identifier3><Identifier4></Identifier4><Amount>45.00</Amount></Bill></BillData>    </DoDataPost>  </s:Body></s:Envelope>',
          responseBody:
            '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><DoDataPostResponse xmlns="HPS.DataPostHandler"><DoDataPostResult>Failure</DoDataPostResult></DoDataPostResponse></s:Body></s:Envelope>',
          responseStatusCode: "OK",
          responseErrorMessage: null,
          isSuccessful: false,
        },
      ],
      netAmount: 0,
      netFeeAmount: 0,
      totalNetAmount: 0,
      reversalCode: null,
      application: Application.Unassigned,
      createdByUserName: "",
    },
  };

  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <TransactionDatapostContent
          transactionEvents={
            successfulResponse.isSuccessful
              ? successfulResponse.transaction.transactionEvents
              : []
          }
          headerSlotRender={(children) => (
            <div slot="modal-title">{children}</div>
          )}
          onCancel={() => {}}
        />
      </NextIntlClientProvider>
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("View Data Post Details")).toBeDefined();
  });
});
