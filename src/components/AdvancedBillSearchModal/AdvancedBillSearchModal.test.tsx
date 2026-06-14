/**
 * Unit tests for AdvancedBillSearchModal component
 *
 * These tests validate the conditional rendering logic in the component:
 *
 * 1. Modal visibility based on isOpen prop
 * 2. Bill Type field rendering after API calls complete
 * 3. Conditional rendering of identifier fields based on bill type version data
 *    - All identifier fields when labels are provided
 *    - No identifier fields when labels are null/undefined
 *    - Partial identifier fields when only some labels exist
 * 4. Error handling and notification display for API failures
 * 5. Bill type auto-selection behavior (single vs. multiple types)
 * 6. Form element rendering (inputs, checkbox, buttons)
 */

import AdvancedBillSearchModal from "@/components/AdvancedBillSearchModal/AdvancedBillSearchModal";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { act, render, waitFor } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";

// Mock the API actions
vi.mock("@/app/api/BillTypeActions", () => ({
  getBillTypeVersion: vi.fn(),
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useParams: vi.fn(),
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

import { VegaNotify } from "@globalpayments/vega";
import { useParams } from "next/navigation";
import React from "react";

const mockGetBillTypeVersion = getBillTypeVersion as Mock;
const mockUseParams = useParams as Mock;
const mockVegaNotifyOpen = VegaNotify.open as Mock;

import { getBillTypeVersion } from "@/app/api/BillTypeActions";

describe("AdvancedBillSearchModal", () => {
  const mockSetIsOpen = vi.fn();

  const mockBillTypes = [
    {
      billTypeId: 1,
      name: "Water Bill",
      transactionTypeId: "1",
      isDefaultBillTypeForMerchant: false,
      isActive: true,
      billTypeVersion: {
        billTypeVersionId: 1,
        paymentPlanEligible: true,
        notificationEligible: true,
        autoPayEligible: true,
        paymentsDisabled: false,
      },
    },
    {
      billTypeId: 2,
      name: "Electric Bill",
      transactionTypeId: "1",
      isDefaultBillTypeForMerchant: true,
      isActive: true,
      billTypeVersion: {
        billTypeVersionId: 1,
        paymentPlanEligible: true,
        notificationEligible: true,
        autoPayEligible: true,
        paymentsDisabled: false,
      },
    },
  ];

  const defaultProps = {
    searchParams: new Map<BillSearchParamKeys, string>([["pageSize", "10"]]),
    isOpen: true,
    setIsOpen: mockSetIsOpen,
    billTypes: mockBillTypes,
  };

  const mockBillTypeVersion = {
    identifier1: { label: "Account Number" },
    identifier2: { label: "Service Address" },
    identifier3: { label: "Phone Number" },
    identifier4: { label: "Email" },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseParams.mockReturnValue({ merchant: "test-merchant" });

    mockGetBillTypeVersion.mockResolvedValue({
      isSuccessful: true,
      billTypeVersion: mockBillTypeVersion,
    });
  });

  describe("when modal is closed", () => {
    it("has the modal open prop set to false", async () => {
      await act(async () =>
        render(<AdvancedBillSearchModal {...defaultProps} isOpen={false} />)
      );

      const modal = screen
        .getByShadowText("Advanced Search - Bill")
        .closest("vega-modal");
      expect(modal).not.toHaveAttribute("open");
    });
  });

  describe("when modal is open", () => {
    it("renders the modal with basic form elements", async () => {
      await act(async () =>
        render(<AdvancedBillSearchModal {...defaultProps} />)
      );

      // Wait a moment for async operations to complete
      await waitFor(
        () => {
          expect(
            screen.getByShadowText("Advanced Search - Bill")
          ).toBeDefined();
        },
        { timeout: 5000 }
      );

      expect(
        screen.getByShadowText("Enter fields to find existing bills.")
      ).toBeDefined();
      expect(screen.getByShadowText("Clear all fields")).toBeDefined();
      expect(screen.getByShadowText("Last Name")).toBeDefined();
      expect(screen.getByShadowText("Amount")).toBeDefined();
      expect(screen.getByShadowText("Due Date")).toBeDefined();
      expect(screen.getByShadowText("Status")).toBeDefined();
      expect(
        screen.getByShadowText("Include paid bills in search")
      ).toBeDefined();
      expect(screen.getByShadowText("Cancel")).toBeDefined();
      expect(screen.getByShadowText("Search")).toBeDefined();
      expect(screen.getByShadowText("Bill Type")).toBeDefined();
    });

    it("renders identifier fields when bill type version is loaded with identifiers", async () => {
      await act(async () =>
        render(
          <AdvancedBillSearchModal
            {...defaultProps}
            billTypes={[defaultProps.billTypes[0]]}
          />
        )
      );

      // Wait for bill type version to be fetched for single bill type
      await waitFor(
        () => {
          expect(mockGetBillTypeVersion).toHaveBeenCalledWith(
            "test-merchant",
            1
          );
        },
        { timeout: 5000 }
      );

      // Wait for identifier fields to render
      await waitFor(
        () => {
          expect(screen.getByShadowText("Account Number")).toBeDefined();
          expect(screen.getByShadowText("Service Address")).toBeDefined();
          expect(screen.getByShadowText("Phone Number")).toBeDefined();
          expect(screen.getByShadowText("Email")).toBeDefined();
        },
        { timeout: 5000 }
      );
    });

    it("does not render identifier fields when bill type version has no labels", async () => {
      const emptyVersion = {
        identifier1: null,
        identifier2: null,
        identifier3: null,
        identifier4: null,
      };

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: emptyVersion,
      });

      await act(async () =>
        render(
          <AdvancedBillSearchModal
            {...defaultProps}
            billTypes={[defaultProps.billTypes[0]]}
          />
        )
      );

      await waitFor(
        () => {
          expect(mockGetBillTypeVersion).toHaveBeenCalled();
        },
        { timeout: 5000 }
      );

      // Small delay to ensure rendering is complete
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(screen.queryByShadowText("Account Number")).toBeNull();
      expect(screen.queryByShadowText("Service Address")).toBeNull();
      expect(screen.queryByShadowText("Phone Number")).toBeNull();
      expect(screen.queryByShadowText("Email")).toBeNull();
    });

    it("renders partial identifier fields when only some have labels", async () => {
      const partialVersion = {
        identifier1: { label: "Account Number" },
        identifier2: null,
        identifier3: { label: "Phone Number" },
        identifier4: null,
      };

      mockGetBillTypeVersion.mockResolvedValue({
        isSuccessful: true,
        billTypeVersion: partialVersion,
      });

      await act(async () =>
        render(
          <AdvancedBillSearchModal
            {...defaultProps}
            billTypes={[defaultProps.billTypes[0]]}
          />
        )
      );

      await waitFor(
        () => {
          expect(mockGetBillTypeVersion).toHaveBeenCalled();
        },
        { timeout: 5000 }
      );

      await waitFor(
        () => {
          expect(screen.getByShadowText("Account Number")).toBeDefined();
          expect(screen.getByShadowText("Phone Number")).toBeDefined();
        },
        { timeout: 5000 }
      );

      expect(screen.queryByShadowText("Service Address")).toBeNull();
      expect(screen.queryByShadowText("Email")).toBeNull();
    });

    describe("error handling", () => {
      it("shows error notification when bill type version API fails", async () => {
        mockGetBillTypeVersion.mockResolvedValue({
          isSuccessful: false,
          message: "Failed to load bill type version",
        });

        await act(async () =>
          render(
            <AdvancedBillSearchModal
              {...defaultProps}
              billTypes={[defaultProps.billTypes[0]]}
            />
          )
        );

        await waitFor(
          () => {
            expect(mockVegaNotifyOpen).toHaveBeenCalledWith({
              title: "Error retrieving bill type details",
              duration: 0,
              message: "Failed to load bill type version",
              type: "error",
            });
          },
          { timeout: 5000 }
        );
      });

      it("uses default error message when API error has no message", async () => {
        mockGetBillTypeVersion.mockResolvedValue({
          isSuccessful: false,
        });

        await act(async () =>
          render(
            <AdvancedBillSearchModal
              {...defaultProps}
              billTypes={[defaultProps.billTypes[0]]}
            />
          )
        );

        await waitFor(
          () => {
            expect(mockVegaNotifyOpen).toHaveBeenCalledWith({
              title: "Error retrieving bill type details",
              duration: 0,
              message: "Unknown error occurred",
              type: "error",
            });
          },
          { timeout: 5000 }
        );
      });
    });

    describe("bill type selection behavior", () => {
      it("auto-selects bill type version when only one bill type is available", async () => {
        mockGetBillTypeVersion.mockResolvedValue({
          isSuccessful: true,
          billTypeVersion: mockBillTypeVersion,
        });

        await act(async () =>
          render(
            <AdvancedBillSearchModal
              {...defaultProps}
              billTypes={[defaultProps.billTypes[0]]}
            />
          )
        );

        await waitFor(
          () => {
            expect(mockGetBillTypeVersion).toHaveBeenCalledWith(
              "test-merchant",
              1
            );
          },
          { timeout: 5000 }
        );
      });

      it("does not auto-select bill type version when multiple bill types are available", async () => {
        await act(async () =>
          render(<AdvancedBillSearchModal {...defaultProps} />)
        );

        // Should not auto-call getBillTypeVersion when multiple options exist
        expect(mockGetBillTypeVersion).not.toHaveBeenCalled();
      });
    });

    describe("form rendering", () => {
      it("renders checkbox for including paid bills", async () => {
        await act(async () =>
          render(<AdvancedBillSearchModal {...defaultProps} />)
        );

        await waitFor(
          () => {
            expect(
              screen.getByShadowText("Include paid bills in search")
            ).toBeDefined();
          },
          { timeout: 5000 }
        );
      });

      it("renders form action buttons", async () => {
        await act(async () =>
          render(<AdvancedBillSearchModal {...defaultProps} />)
        );

        await waitFor(
          () => {
            expect(screen.getByShadowText("Cancel")).toBeDefined();
            expect(screen.getByShadowText("Search")).toBeDefined();
          },
          { timeout: 5000 }
        );
      });
    });
  });
});
