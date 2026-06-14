import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import PayorFieldsContent from "./PayorFieldsContent";

// Mock the API actions
const mockgetRequiredPayorFieldConfigurations = vi.fn();

vi.mock(
  "@/app/api/configurations/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    getRequiredPayorFieldConfigurations: (...args: unknown[]) =>
      mockgetRequiredPayorFieldConfigurations(...args),
  })
);

vi.mock(
  "@/app/api/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    updateRequiredPayorFieldConfigurations: vi.fn(),
  })
);

const mockMerchantPayorFieldConfiguration = {
  firstNameIsRequired: true,
  middleNameIsRequired: false,
  lastNameIsRequired: true,
  addressIsRequired: true,
  cityIsRequired: true,
  stateIsRequired: true,
  zipIsRequired: true,
  phoneNumberIsRequired: false,
  emailIsRequired: true,
  mobilePhoneNumberIsRequired: false,
  businessNameIsRequired: true,
  businessNameIsVisible: false,
};

describe("PayorFieldsContent", () => {
  it("renders title", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <PayorFieldsContent
          merchantPayorFieldConfiguration={mockMerchantPayorFieldConfiguration}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getAllByShadowText(`Payor Fields`)).toBeDefined();
  });
});
