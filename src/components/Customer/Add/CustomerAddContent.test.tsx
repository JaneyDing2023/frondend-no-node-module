import CustomerAddContent, {
  addCustomerSteps,
} from "@/components/Customer/Add/CustomerAddContent";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { fireEvent, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useParams } from "next/navigation";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

// Mock the API action
vi.mock("@/app/api/CustomerActions", () => ({
  insertCustomer: vi.fn(),
}));

// Mock Next.js navigation hooks
vi.mock("next/navigation", () => ({
  useParams: vi.fn(),
}));

// Mock the i18n navigation
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock uuid
vi.mock("uuid", () => ({
  v4: vi.fn(() => "mock-uuid-123"),
}));

// Mock child components
vi.mock("@/components/Customer/CustomerEntryForm", () => ({
  default: function CustomerEntryForm() {
    return <div data-testid="customer-entry-form">Customer Entry Form</div>;
  },
}));

const mockSetStep = vi.fn();
const mockSetAllComplete = vi.fn();
const mockSetHeader = vi.fn();
const mockSetSubHeader = vi.fn();
const mockOnCancel = vi.fn();
const mockOnDone = vi.fn();

const defaultProps = {
  merchantConfigurations: {
    cityIsRequired: true,
    emailIsRequired: true,
    firstNameIsRequired: true,
    lastNameIsRequired: true,
    middleNameIsRequired: false,
    phoneNumberIsRequired: true,
    stateIsRequired: true,
    zipIsRequired: true,
    addressIsRequired: true,
    mobilePhoneNumberIsRequired: false,
    businessNameIsRequired: false,
    businessNameIsVisible: false,
  },
  step: 0,
  setStep: mockSetStep,
  setAllComplete: mockSetAllComplete,
  setHeader: mockSetHeader,
  setSubHeader: mockSetSubHeader,
  onCancel: mockOnCancel,
  onDone: mockOnDone,
};

describe("CustomerAddContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (useParams as MockedFunction<typeof useParams>).mockReturnValue({
      merchant: "test-merchant",
    });
  });

  it("renders the customer entry form when step is 0", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAddContent {...defaultProps} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByTestId("customer-entry-form")).toBeInTheDocument();
    expect(
      screen.getByShadowRole("button", { name: "Cancel" })
    ).toBeInTheDocument();
    expect(
      screen.getByShadowRole("button", { name: "Add Customer" })
    ).toBeInTheDocument();
  });

  it("sets correct header and subheader for step 0", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAddContent {...defaultProps} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(mockSetHeader).toHaveBeenCalledWith("New Customer");
    expect(mockSetSubHeader).toHaveBeenCalledWith(
      "Enter fields to add a new customer."
    );
  });

  it("calls onCancel when Cancel button is clicked", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAddContent {...defaultProps} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    fireEvent.click(screen.getByShadowRole("button", { name: "Cancel" }));
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it("does not render form when step is 1", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAddContent {...defaultProps} step={1} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.queryByTestId("customer-entry-form")).not.toBeInTheDocument();
  });

  it("does not render any step content when step is neither 0 nor 1", async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <CustomerAddContent {...defaultProps} step={99} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.queryByTestId("customer-entry-form")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("customer-add-progress")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("customer-add-success")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("customer-add-error")).not.toBeInTheDocument();
  });

  it("exports addCustomerSteps correctly", () => {
    expect(addCustomerSteps).toEqual([
      "Customer Information",
      "Saving Changes",
    ]);
  });
});
