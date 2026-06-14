import AdvancedFutureDatedTransactionSearchModal from "@/components/Transaction/FutureDated/Search/AdvancedFutureDatedTransactionSearchModal";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

// Mock the API actions
const mockGetPaymentBillTypes = vi.fn();
const mockGetBillTypeVersion = vi.fn();

vi.mock("@/app/api/BillTypeActions", () => ({
  getPaymentBillTypes: (...args: unknown[]) => mockGetPaymentBillTypes(...args),
  getBillTypeVersion: (...args: unknown[]) => mockGetBillTypeVersion(...args),
}));

// Mock the PageHeader component
vi.mock("@/components/Common/PageHeader", () => ({
  default: function MockPageHeader({
    textPrimary,
    textSecondary,
  }: {
    textPrimary: string;
    textSecondary: string;
  }) {
    return (
      <div data-testid="page-header">
        <h1>{textPrimary}</h1>
        <p>{textSecondary}</p>
      </div>
    );
  },
}));

// Mock the InputSkeleton component
vi.mock("@/components/Skeletons/InputSkeleton", () => ({
  default: function MockInputSkeleton() {
    return <div data-testid="input-skeleton">Loading...</div>;
  },
}));

describe("AdvancedFutureDatedTransactionSearchModal", () => {
  const mockSetSearchParams = vi.fn();
  const mockSetIsOpen = vi.fn();

  const defaultProps = {
    defaultSearchParams: new Map<FutureDatedTransactionSearchParamKeys, string>(
      [
        ["page", "1"],
        ["pageSize", "10"],
      ]
    ),
    setSearchParams: mockSetSearchParams,
    isOpen: true,
    setIsOpen: mockSetIsOpen,
  };

  const mockBillTypes: IMerchantBillTypeBase[] = [
    {
      billTypeId: 1,
      name: "Electric Bill",
      isActive: true,
      isDefaultBillTypeForMerchant: false,
      transactionTypeId: "1",
      billTypeVersion: {
        billTypeVersionId: 1,
        paymentPlanEligible: true,
        autoPayEligible: true,
        notificationEligible: true,
        paymentsDisabled: false,
      },
    },
    {
      billTypeId: 2,
      name: "Water Bill",
      isActive: true,
      isDefaultBillTypeForMerchant: true,
      transactionTypeId: "2",
      billTypeVersion: {
        billTypeVersionId: 1,
        paymentPlanEligible: true,
        autoPayEligible: true,
        notificationEligible: true,
        paymentsDisabled: false,
      },
    },
  ];

  const mockBillTypeVersion: BillTypeVersion = {
    billTypeVersionId: 1,
    amount: {
      label: "Amount",
      isRequired: true,
      isDropdown: false,
      dropdownList: "",
    },
    identifier1: {
      label: "Account Number",
      isRequired: true,
      isDropdown: false,
      regex: "",
      selectionList: "",
      searchable: true,
      mustMatchSearchTerm: false,
      requiredForSearch: false,
      allowForBillRegistration: true,
      isSearchOnly: false,
    },
    identifier2: {
      label: "Service Address",
      isRequired: false,
      isDropdown: false,
      regex: "",
      selectionList: "",
      searchable: true,
      mustMatchSearchTerm: false,
      requiredForSearch: false,
      allowForBillRegistration: true,
      isSearchOnly: false,
    },
    identifier3: {
      label: "Customer ID",
      isRequired: false,
      isDropdown: false,
      regex: "",
      selectionList: "",
      searchable: true,
      mustMatchSearchTerm: false,
      requiredForSearch: false,
      allowForBillRegistration: true,
      isSearchOnly: false,
    },
    identifier4: {
      label: "Reference Number",
      isRequired: false,
      isDropdown: false,
      regex: "",
      selectionList: "",
      searchable: true,
      mustMatchSearchTerm: false,
      requiredForSearch: false,
      allowForBillRegistration: true,
      isSearchOnly: false,
    },
    paymentsDisabled: false,
  };

  const messages = { Common: { cancel: "Cancel", search: "Search" } };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPaymentBillTypes.mockResolvedValue({
      isSuccessful: true,
      billTypes: mockBillTypes,
      message: "",
    });
    mockGetBillTypeVersion.mockResolvedValue({
      billTypeVersion: mockBillTypeVersion,
    });
  });

  const renderComponent = async (props = {}) => {
    await act(async () => {
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <AdvancedFutureDatedTransactionSearchModal
            {...defaultProps}
            {...props}
          />
        </NextIntlClientProvider>
      );
    });
  };

  describe("Basic Rendering", () => {
    it("should render the modal when isOpen is true", async () => {
      await renderComponent();

      expect(screen.getByTestId("page-header")).toBeInTheDocument();
      expect(
        screen.getByText("Advanced Search - Future Dated Transactions")
      ).toBeInTheDocument();
    });

    it("should render basic form fields", async () => {
      await renderComponent();

      // Wait for the component to load
      await waitFor(() => {
        expect(
          screen.getByText("Future Dated Transaction ID")
        ).toBeInTheDocument();
      });

      expect(
        screen.getByText("Future Dated Transaction ID")
      ).toBeInTheDocument();
      expect(screen.getByText("Last Name")).toBeInTheDocument();
      expect(screen.getByText("Account Number")).toBeInTheDocument();
      expect(screen.getByText("Amount")).toBeInTheDocument();
      expect(screen.getByText("Date Scheduled")).toBeInTheDocument();
    });
  });

  describe("Bill Types", () => {
    it("should call getPaymentBillTypes on component mount", async () => {
      await renderComponent();

      expect(mockGetPaymentBillTypes).toHaveBeenCalledWith("Test Merchant");
    });

    it("should handle empty bill types response", async () => {
      mockGetPaymentBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: [],
        message: "",
      });

      await renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Bill Type")).toBeInTheDocument();
      });

      expect(mockGetBillTypeVersion).not.toHaveBeenCalled();
    });

    it("should select bill type when only one is available", async () => {
      mockGetPaymentBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: [mockBillTypes[0]],
        message: "",
      });

      await renderComponent();

      await waitFor(() => {
        expect(mockGetBillTypeVersion).toHaveBeenCalledWith(
          "Test Merchant",
          mockBillTypes[0].billTypeId
        );
      });
    });
  });

  describe("Form Submission", () => {
    it("should handle form submission", async () => {
      await renderComponent();

      // Wait for component to be ready
      await waitFor(() => {
        expect(screen.getByText("Bill Type")).toBeInTheDocument();
      });

      // Simulate form submission by finding the form element
      const formElement = document.querySelector("vega-form");
      expect(formElement).toBeInTheDocument();

      // Mock form submission data
      const mockFormData = {
        id1: "test123",
        id2: "",
        id3: "",
        id4: "",
        accountNumber: "12345",
        lastName: "Smith",
        amount: ["100", "200"],
        transactionDate: "2025-08-15",
      };

      // Trigger form submission event
      if (formElement) {
        fireEvent(
          formElement,
          new CustomEvent("vegaFormSubmit", { detail: mockFormData })
        );
      }

      expect(mockSetIsOpen).toHaveBeenCalledWith(false);
      expect(mockSetSearchParams).toHaveBeenCalled();
    });

    it("should close modal on cancel", async () => {
      await renderComponent();

      // Find and click the modal close button
      const modalElement = document.querySelector("vega-modal");
      if (modalElement) {
        fireEvent(modalElement, new CustomEvent("vegaClose"));
      }

      expect(mockSetIsOpen).toHaveBeenCalledWith(false);
    });
  });

  describe("Edge Cases", () => {
    it("should handle API errors gracefully", async () => {
      mockGetPaymentBillTypes.mockResolvedValue({
        isSuccessful: false,
        billTypes: [],
        message: "API Error",
      });

      await renderComponent();

      // Component should still render even with API errors
      expect(screen.getByTestId("page-header")).toBeInTheDocument();
    });
  });
});
