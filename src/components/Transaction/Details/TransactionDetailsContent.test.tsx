import TransactionDetailsContent from "@/components/Transaction/Details/TransactionDetailsContent";
import { ReceiptResponse } from "@/types/ReceiptResponse";
import { TransactionDetailResponse } from "@/types/Transaction.types";
import { Application } from "@/types/enums/Application";
import { AuthorizationType } from "@/types/enums/AuthorizationTypes";
import { Gateway } from "@/types/enums/Gateway";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ReversalType } from "@/types/enums/ReversalType";
import { Role } from "@/types/enums/Role";
import { TransactionType } from "@/types/enums/TransactionType";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

vi.mock("./AuthorizationCard", () => ({
  default: function AuthorizationCard() {
    return <div>Authorization Card</div>;
  },
}));

vi.mock("../Common/BillDetailCard/BillDetailCard", () => ({
  default: function BillDetailCard() {
    return <div>Bill Detail Card</div>;
  },
}));

vi.mock("./PayorCard", () => ({
  default: function PayorCard() {
    return <div>Payor Card</div>;
  },
}));

vi.mock("./TransactionAmountCard", () => ({
  default: function TransactionAmountCard() {
    return <div>Transaction Amount Card</div>;
  },
}));

vi.mock("./TransactionEventCard", () => ({
  default: function TransactionEventCard() {
    return <div>Transaction Event Card</div>;
  },
}));

vi.mock("./TransactionHeader", () => ({
  default: function TransactionHeader() {
    return <div>Transaction Header Card</div>;
  },
}));

vi.mock("@/extensions/StringExtensions", () => ({
  simpleHash: vi.fn(() => "mocked-hash"),
}));

vi.mock("@/app/api/EmailServiceActions", () => ({
  sendReceiptEmail: vi.fn(),
}));

const mockReceipt: ReceiptResponse = {
  pdfContents: "",
  isSuccessful: false,
};

describe("TransactionDetailsContent", () => {
  const successfulResponse: TransactionDetailResponse = {
    isSuccessful: true,
    transaction: {
      application: Application.VirtualTerminal,
      transactionId: 9710632,
      originalTransactionId: null,
      transactionDate: "2025-01-30T12:00:00Z",
      transactionType: TransactionType.Payment,
      reversalCode: null,
      createdByUserName: "Test User",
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
          netAmount: 30,
        },
      ],
      amount: 30,
      netAmount: 30,
      feeAmount: 3.3,
      netFeeAmount: 3.3,
      totalAmount: 33.3,
      totalNetAmount: 30,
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
          gateway: Gateway.POSGateway,
          gatewayBatchID: "40422",
          batchCloseDate: "2025-01-30T12:00:00Z",
          maskedAccountNumber: "4448",
          avsResultText: "AVS Not Requested.",
          cvvResultText: "Match.",
        },
        {
          authorizationType: AuthorizationType.Fee,
          paymentMethod: PaymentMethod.VISACredit,
          authCode: "048593",
          referenceNumber: "1732136689",
          gateway: Gateway.POSGateway,
          gatewayBatchID: "40422",
          batchCloseDate: "2025-01-30T12:00:00Z",
          maskedAccountNumber: "4448",
          avsResultText: "AVS Not Requested.",
          cvvResultText: "Match.",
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
    },
  };

  it("renders reversal banner when originalTransactionId is present", async () => {
    const transactionWithReversal = {
      ...successfulResponse.transaction,
      originalTransactionId: 123456,
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transactionWithReversal}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(
      screen.getByShadowText("This transaction is a reversal")
    ).toBeDefined();
  });

  it("renders reversal button when conditions are met", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Refund Transaction")).toBeDefined();
  });

  it("does not render reversal button when conditions are not met", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  // it("renders transaction actions button group", async () => {
  //   const result = render(
  //
  //       <TransactionDetailsContent
  //         transaction={successfulResponse.transaction}
  //         reversalType={ReversalType.None}
  //         userRole={Role.Cashier}
  //         headerSlotRender={(children) => (
  //           <div slot="modal-title">{children}</div>
  //         )}
  //         onCancel={() => {}}
  //       />
  //     </TestWrapper>
  //   );
  //   await waitForVegaReady(result, 500);

  //   expect(screen.getByShadowText("Email Receipt")).toBeDefined();
  //   expect(screen.getByShadowText("Print PDF")).toBeDefined();
  //   expect(screen.getByShadowText("Download")).toBeDefined();
  //   expect(screen.getByShadowText("Resend Data Post")).toBeDefined();
  // });

  it("renders transaction header card", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Transaction Header Card")).toBeDefined();
  });

  it("renders transaction amount card", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Transaction Amount Card")).toBeDefined();
  });

  it("renders bill detail card", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Bill Detail Card")).toBeDefined();
  });

  it("renders payor card", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Payor Card")).toBeDefined();
  });

  it("renders 2 authorization cards", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowText("Authorization Card")).toBeDefined();
    expect(screen.getAllByShadowText("Authorization Card")).toHaveLength(2);
  });

  it("renders transaction event card", async () => {
    const result = render(
      <TransactionDetailsContent
        transaction={successfulResponse.transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None}
        userRole={Role.Cashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );
    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Transaction Event Card")).toBeDefined();
  });

  it("shows reversal button when all conditions are met", async () => {
    const transaction = {
      ...successfulResponse.transaction,
      authorizations: [
        {
          ...successfulResponse.transaction.authorizations[0],
          authorizationType: AuthorizationType.Base,
          paymentMethod: PaymentMethod.VISACredit,
          gateway: Gateway.POSGateway,
        },
      ],
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Refund Transaction")).toBeDefined();
  });

  it("hides reversal button when user role is not allowed", async () => {
    const transaction = {
      ...successfulResponse.transaction,
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.Cashier} // User role not allowed
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  it("hides reversal button when reversal type is None", async () => {
    const transaction = {
      ...successfulResponse.transaction,
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.None} // Reversal type is None
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  it("hides reversal button when transaction is fully reversed", async () => {
    const transaction = {
      ...successfulResponse.transaction,
      amount: 0, // Fully reversed
      feeAmount: 0,
      netAmount: 0,
      netFeeAmount: 0,
      authorizations: [
        {
          ...successfulResponse.transaction.authorizations[0],
          authorizationType: AuthorizationType.Base,
          paymentMethod: PaymentMethod.DiscoverCredit,
        },
        {
          ...successfulResponse.transaction.authorizations[1],
          authorizationType: AuthorizationType.Fee,
          paymentMethod: PaymentMethod.DiscoverCredit,
        },
      ],
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  it("hides reversal button when CashierPlus tries to refund", async () => {
    const transaction = {
      ...successfulResponse.transaction,
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.CashierPlus} // CashierPlus role
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  it("hides reversal button when refunding a PIN debit transaction", async () => {
    const transaction = {
      ...successfulResponse.transaction,
      authorizations: [
        {
          ...successfulResponse.transaction.authorizations[0],
          authorizationType: AuthorizationType.Base,
          paymentMethod: PaymentMethod.VISACredit,
          gateway: Gateway.POSGatewayDebitSale, // PIN debit transaction
        },
      ],
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return}
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });

  it("hides reversal button when reversing a reversal transaction", async () => {
    const transaction = {
      ...successfulResponse.transaction,
      transactionType: TransactionType.Reversal, // Reversal transaction
    };

    const result = render(
      <TransactionDetailsContent
        transaction={transaction}
        receipt={mockReceipt}
        reversalType={ReversalType.Return} // Reversal type is Return
        userRole={Role.AdvancedCashier}
        headerSlotRender={(children) => (
          <div slot="modal-title">{children}</div>
        )}
        onCancel={() => {}}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.queryByShadowText("Refund Transaction")).toBeNull();
  });
});
