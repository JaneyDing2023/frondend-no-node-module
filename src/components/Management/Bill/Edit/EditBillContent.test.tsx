import { IMerchantBill } from "@/types/Bill.types";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render, RenderResult } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { act } from "react";
import { screen } from "shadow-dom-testing-library";
import EditBillContent from "./EditBillContent";

const merchantConfiguration: IMerchantRequiredPayorFieldConfiguration = {
  firstNameIsRequired: false,
  middleNameIsRequired: false,
  lastNameIsRequired: false,
  addressIsRequired: false,
  cityIsRequired: false,
  stateIsRequired: false,
  zipIsRequired: false,
  phoneNumberIsRequired: false,
  emailIsRequired: false,
  mobilePhoneNumberIsRequired: false,
  businessNameIsRequired: false,
  businessNameIsVisible: false,
};

vi.mock("@/app/api/BillActions", () => ({
  updateBill: vi.fn(),
}));

vi.mock("@/app/api/CustomerActions", () => ({
  insertCustomer: vi.fn(),
}));

vi.mock("@/app/api/BillTypeActions", () => ({
  getPaymentBillTypes: vi.fn().mockResolvedValue({
    isSuccessful: true,
    billTypes: [
      {
        billTypeId: 1,
        name: "Test Bill Type",
        isDefaultBillTypeForMerchant: true,
      },
    ],
  }),
  getBillTypeVersion: vi.fn().mockResolvedValue({
    isSuccessful: true,
    billTypeVersion: {},
  }),
}));

vi.mock(
  "@/app/api/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    getMerchantBillConfiguration: vi.fn().mockResolvedValue({
      isSuccessful: true,
      merchantConfigValues: {},
    }),
  })
);

describe("CreateNewBillContent", () => {
  it("renders title", async () => {
    let result: RenderResult;

    await act(async () => {
      result = render(
        <NextIntlClientProvider locale="en">
          <EditBillContent
            defaultBill={{} as IMerchantBill}
            merchantConfiguration={merchantConfiguration}
            step={0}
            setStep={vi.fn()}
            setAllComplete={vi.fn()}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(screen.getAllByShadowText("Bill Type")).toBeDefined();
  });

  it("Due Date input is required", async () => {
    let result: RenderResult;

    await act(async () => {
      result = render(
        <NextIntlClientProvider locale="en">
          <EditBillContent
            defaultBill={{} as IMerchantBill}
            merchantConfiguration={merchantConfiguration}
            step={0}
            setStep={vi.fn()}
            setAllComplete={vi.fn()}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(
      result!.container.querySelector('vega-date-picker[label="Due Date"]')
    ).vegaToBeRequired();
  });

  it("Customer Selection Renders", async () => {
    let result: RenderResult;

    await act(async () => {
      result = render(
        <NextIntlClientProvider locale="en">
          <EditBillContent
            defaultBill={{} as IMerchantBill}
            merchantConfiguration={merchantConfiguration}
            step={1}
            setStep={vi.fn()}
            setAllComplete={vi.fn()}
          />
        </NextIntlClientProvider>
      );

      await waitForVegaReady(result, 500);
    });

    expect(result!.container.querySelector("Customer Type")).toBeDefined();
  });
});
