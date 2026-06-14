import BillDetailModal from "@/components/BillDetailModal/BillDetailModal";
import { IMerchantBill } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

const singleBill: IMerchantBill = {
  id: "1",
  billTypeId: "1",
  billType: "Bill Type 1",
  amount: "5.0",
  dueDate: "05/05/2024",
  id1: "123456",
  id1IsSearchOnly: false,
  id2IsSearchOnly: false,
  id3IsSearchOnly: false,
  id4IsSearchOnly: false,
  customer: {
    customerId: 1,
    firstName: "John",
    lastName: "Doe",
    merchantCustomerId: "C123",
    address: "123 Main St",
    city: "Anytown",
    state: "CA",
    postal: "12345",
    email: "john.doe@example.com",
    createDateUTC: new Date(),
    mobilePhone: "555-1234",
    mobilePhoneCountry: "US",
    preferredContactMethod: "email",
  },
};

vi.mock("@/components/BillDisplay/BillDisplay", () => ({
  default: () => {
    return <></>;
  },
}));

describe("BillDetailModal", () => {
  it("renders modal", async () => {
    const result = render(
      <BillDetailModal open={false} onClose={vi.fn()} bill={singleBill} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Review your bill information."));
  });
});
