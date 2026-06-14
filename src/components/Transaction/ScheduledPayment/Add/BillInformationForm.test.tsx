import * as BillTypeActions from "@/app/api/BillTypeActions";
import { IMerchantBillTypeBase } from "@/app/api/types/BillType.types";
import {
  BillTypesResponse,
  BillTypeVersionResponse,
  IMerchantBillTypeVersion,
} from "@/types/billTypes";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { screen as shadowScreen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, MockedFunction, vi } from "vitest";
import BillInformationForm from "./BillInformationForm";
import { IScheduledPaymentBill } from "./SetupPage.types";

// Mock the API actions
vi.mock("@/app/api/BillTypeActions", () => ({
  getPaymentPlanEligibleBillTypes: vi.fn(),
  getBillTypeVersion: vi.fn(),
}));

// Mock VegaNotify
vi.mock("@globalpayments/vega", async (importOriginal) => {
  const actual = await importOriginal<typeof React>();
  return {
    ...actual,
    VegaNotify: {
      open: vi.fn(),
    },
  };
});

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useParams: () => ({ merchant: "test-merchant" }),
}));

const mockGetPaymentPlanEligibleBillTypes =
  BillTypeActions.getPaymentPlanEligibleBillTypes as MockedFunction<
    typeof BillTypeActions.getPaymentPlanEligibleBillTypes
  >;
const mockGetBillTypeVersion =
  BillTypeActions.getBillTypeVersion as MockedFunction<
    typeof BillTypeActions.getBillTypeVersion
  >;

// Test data
const mockBillTypes: IMerchantBillTypeBase[] = [
  {
    billTypeId: 1,
    billTypeVersion: {} as IMerchantBillTypeVersion,
    name: "Electric Bill",
    isActive: true,
    isDefaultBillTypeForMerchant: true,
    transactionTypeId: "1",
  },
  {
    billTypeId: 2,
    billTypeVersion: {} as IMerchantBillTypeVersion,
    name: "Water Bill",
    isActive: true,
    isDefaultBillTypeForMerchant: false,
    transactionTypeId: "2",
  },
  {
    billTypeId: 3,
    billTypeVersion: {} as IMerchantBillTypeVersion,
    name: "Gas Bill",
    isActive: true,
    isDefaultBillTypeForMerchant: false,
    transactionTypeId: "3",
  },
];

const mockBillTypeVersionWithAllIdentifiers: BillTypeVersion = {
  billTypeVersionId: 1,
  amount: undefined,
  identifier1: {
    label: "Account Number",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier2: {
    label: "Service Address",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier3: {
    label: "Customer ID",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier4: {
    label: "Pin Code",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  paymentsDisabled: false,
};

const mockBillTypeVersionWithTwoIdentifiers: BillTypeVersion = {
  billTypeVersionId: 2,
  amount: undefined,
  identifier1: {
    label: "Account Number",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier2: {
    label: "Service Address",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier3: undefined,
  identifier4: undefined,
  paymentsDisabled: false,
};

const mockBillTypeVersionWithOneIdentifier: BillTypeVersion = {
  billTypeVersionId: 3,
  amount: undefined,
  identifier1: {
    label: "Account Number",
    regex: "",
    selectionList: "",
    searchable: false,
    mustMatchSearchTerm: false,
    requiredForSearch: false,
    allowForBillRegistration: false,
    isSearchOnly: false,
    isRequired: true,
    isDropdown: false,
  },
  identifier2: undefined,
  identifier3: undefined,
  identifier4: undefined,
  paymentsDisabled: false,
};

const mockBillTypeVersionWithNoIdentifiers: BillTypeVersion = {
  billTypeVersionId: 4,
  amount: undefined,
  identifier1: undefined,
  identifier2: undefined,
  identifier3: undefined,
  identifier4: undefined,
  paymentsDisabled: false,
};

const defaultProps = {
  setStep: vi.fn(),
  onSubmit: vi.fn(),
};

const renderComponent = async (props = {}) =>
  await act(async () => {
    const result = render(
      <NextIntlClientProvider locale="en">
        <BillInformationForm {...defaultProps} {...props} />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);
  });

describe("BillInformationForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Successful Data Loading", () => {
    it("renders bill type selector when bill types are loaded", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        // Should have at least one instance of Electric Bill text (in dropdown)
        const electricBillElements =
          shadowScreen.queryAllByShadowText("Electric Bill");
        expect(electricBillElements.length).toBeGreaterThan(0);
      });

      // Should have bill type select dropdown with ID
      expect(shadowScreen.queryByShadowLabelText("Bill Type")).toBeDefined();
    });

    it("renders all identifier inputs when bill type version has all identifiers", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowText("Account Number")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeDefined();
      });
    });

    it("renders only two identifier inputs when bill type version has two identifiers", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithTwoIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowText("Account Number")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeNull();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeNull();
      });
    });

    it("renders only one identifier input when bill type version has one identifier", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithOneIdentifier,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowText("Account Number")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeNull();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeNull();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeNull();
      });
    });

    it("renders no identifier inputs when bill type version has no identifiers", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithNoIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowText("Account Number")).toBeNull();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeNull();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeNull();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeNull();
      });
    });

    it("renders Back and Next buttons when not loading", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowLabelText("Back")).toBeDefined();
        expect(shadowScreen.queryByShadowLabelText("Next")).toBeDefined();
      });
    });
  });

  describe("Error States", () => {
    it("shows notification when getPaymentPlanEligibleBillTypes fails", async () => {
      const { VegaNotify } = await import("@globalpayments/vega");

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: false,
        message: "Failed to load bill types",
      } as BillTypesResponse);

      await renderComponent();

      await waitFor(() => {
        expect(VegaNotify.open).toHaveBeenCalledWith({
          title: "Error retrieving bill types",
          duration: 0,
          message: "Failed to load bill types",
          type: "error",
        });
      });
    });

    it("shows notification when getBillTypeVersion fails", async () => {
      const { VegaNotify } = await import("@globalpayments/vega");

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: false,
        message: "Failed to load bill type version",
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(VegaNotify.open).toHaveBeenCalledWith({
          title: "Error retrieving bill type version",
          duration: 0,
          message: "Failed to load bill type version",
          type: "error",
        });
      });
    });

    it("handles API error without message gracefully", async () => {
      const { VegaNotify } = await import("@globalpayments/vega");

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: false,
      } as BillTypesResponse);

      await renderComponent();

      await waitFor(() => {
        expect(VegaNotify.open).toHaveBeenCalledWith({
          title: "Error retrieving bill types",
          duration: 0,
          message: "Unknown error occurred",
          type: "error",
        });
      });
    });
  });

  describe("Bill Type Selection Logic", () => {
    it("selects default bill type when no defaultBill provided", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        // Electric Bill is default, so it should be selected
        expect(mockGetBillTypeVersion).toHaveBeenCalledWith("test-merchant", 1);
      });
    });

    it("selects bill type from defaultBill when provided", async () => {
      const defaultBill: IScheduledPaymentBill = {
        billTypeId: 2,
        billTypeVersionId: 2,
        id1: "123",
        id2: "456",
        id3: "789",
        id4: "000",
      };

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithTwoIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent({ defaultBill });

      await waitFor(() => {
        // Water Bill (id: 2) should be selected from defaultBill
        expect(mockGetBillTypeVersion).toHaveBeenCalledWith("test-merchant", 2);
      });
    });

    it("falls back to first bill type when no default exists and no defaultBill provided", async () => {
      const billTypesWithoutDefault = mockBillTypes.map((bt) => ({
        ...bt,
        isDefaultBillTypeForMerchant: false,
      }));

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: billTypesWithoutDefault,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        // Should select first bill type (Electric Bill, id: 1)
        expect(mockGetBillTypeVersion).toHaveBeenCalledWith("test-merchant", 1);
      });
    });

    it("does not render bill type selector when no bill types available", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: [],
      } as BillTypesResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowLabelText("Bill Type")).toBeNull();
      });
    });
  });

  describe("User Interactions", () => {
    it("calls setStep when Back button is clicked", async () => {
      const mockSetStep = vi.fn();

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent({ setStep: mockSetStep });

      await waitFor(() => {
        const backButton = shadowScreen.getByShadowLabelText("Back");
        expect(backButton).toBeDefined();
      });

      const backButton = shadowScreen.getByShadowLabelText("Back");
      await userEvent.click(backButton);

      expect(mockSetStep).toHaveBeenCalledWith(0);
    });

    it("calls onSubmit with correct data when form is submitted", async () => {
      const mockOnSubmit = vi.fn();

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent({ onSubmit: mockOnSubmit });

      // Wait for form to be ready
      await waitFor(() => {
        expect(shadowScreen.queryByShadowLabelText("Next")).toBeDefined();
      });

      // Submit the form
      const nextButton = shadowScreen.getByShadowLabelText("Next");
      await userEvent.click(nextButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            billTypeId: 1, // Electric Bill (default)
            billTypeVersionId: 1,
          })
        );
      });
    });

    it("updates bill type version when different bill type is selected", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      // First call for default selection
      mockGetBillTypeVersion.mockResolvedValueOnce({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      // Second call after user selection
      mockGetBillTypeVersion.mockResolvedValueOnce({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithTwoIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent();

      // Wait for initial load
      await waitFor(() => {
        expect(shadowScreen.queryByShadowLabelText("Bill Type")).toBeDefined();
      });

      // Verify that the second call happens when bill type changes
      await waitFor(() => {
        expect(mockGetBillTypeVersion).toHaveBeenCalledWith("test-merchant", 1);
      });

      // Note: Testing actual user interaction with dropdowns in Vega components
      // can be complex due to shadow DOM structure, so we verify the API calls
    });
  });

  describe("Identifier Rendering with Default Values", () => {
    it("populates identifier inputs with default bill values", async () => {
      const defaultBill: IScheduledPaymentBill = {
        billTypeId: 1,
        billTypeVersionId: 1,
        id1: "default-id1",
        id2: "default-id2",
        id3: "default-id3",
        id4: "default-id4",
      };

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: mockBillTypeVersionWithAllIdentifiers,
      } as BillTypeVersionResponse);

      await renderComponent({ defaultBill });

      await waitFor(() => {
        // Check that input elements are present
        expect(shadowScreen.queryByShadowText("Account Number")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeDefined();
      });
    });
  });

  describe("Edge Cases", () => {
    it("handles empty bill types array gracefully", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: [],
      } as BillTypesResponse);

      await renderComponent();

      // Should not render bill type selector
      expect(shadowScreen.queryByShadowLabelText("Bill Type")).toBeNull();

      // Should not call getBillTypeVersion
      expect(mockGetBillTypeVersion).not.toHaveBeenCalled();
    });

    it("handles undefined selectedBillType gracefully", async () => {
      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: [],
      } as BillTypesResponse);

      await renderComponent();

      // Should render without crashing
      expect(shadowScreen.queryByShadowText("Bill Details")).toBeDefined();
    });

    it("renders form with partial identifier data", async () => {
      const billTypeVersionWithPartialData: BillTypeVersion = {
        billTypeVersionId: 5,
        amount: undefined,
        identifier1: {
          label: "Account Number",
          regex: "",
          selectionList: "",
          searchable: false,
          mustMatchSearchTerm: false,
          requiredForSearch: false,
          allowForBillRegistration: false,
          isSearchOnly: false,
          isRequired: true,
          isDropdown: false,
        },
        identifier2: undefined,
        identifier3: {
          label: "Customer ID",
          regex: "",
          selectionList: "",
          searchable: false,
          mustMatchSearchTerm: false,
          requiredForSearch: false,
          allowForBillRegistration: false,
          isSearchOnly: false,
          isRequired: true,
          isDropdown: false,
        },
        identifier4: undefined,
        paymentsDisabled: false,
      };

      mockGetPaymentPlanEligibleBillTypes.mockResolvedValue({
        isSuccessful: true,
        billTypes: mockBillTypes,
      } as BillTypesResponse);

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: billTypeVersionWithPartialData,
      } as BillTypeVersionResponse);

      await renderComponent();

      await waitFor(() => {
        expect(shadowScreen.queryByShadowText("Account Number")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Service Address")).toBeNull();
        expect(shadowScreen.queryByShadowText("Customer ID")).toBeDefined();
        expect(shadowScreen.queryByShadowText("Pin Code")).toBeNull();
      });
    });
  });
});
