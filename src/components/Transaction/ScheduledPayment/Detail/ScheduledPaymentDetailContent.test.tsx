import { usePaymentPlanScheduleTypeToNames } from "@/hooks/usePaymentPlanScheduleTypesToNames";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ScheduledPaymentDetailResponse } from "@/types/ScheduledPayment.types";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render, renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ScheduledPaymentDetailContent from "./ScheduledPaymentDetailContent";

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({
    merchant: "test-merchant",
  }),
}));

const mockSuccessfulDetailResponse: ScheduledPaymentDetailResponse = {
  isSuccessful: true,
  scheduledPaymentDetail: {
    id: 123,
    planType: 1,
    scheduleType: 2,
    amount: 1000,
    amountCollected: 500,
    status: "Active",
    bills: [
      {
        billTypeName: "Utility Bill",
        id1: "332211",
        identifier1Label: "Identifier 1",
        id2: "",
        identifier2Label: "",
        id3: "",
        identifier3Label: "",
        id4: "",
        identifier4Label: "",
      },
    ],
    createdDate: "2024-01-01",
    createdBy: "Admin",
    initialPaymentMethod: 1,
    totalNumberOfPayments: 12,
    payorFirstName: "John",
    payorLastName: "Doe",
    payorEmail: "john@example.com",
    payorPhoneNumber: "555-1234",
    primaryAccount: {
      paymentMethod: PaymentMethod.MastercardCredit,
      accountLastFour: "5454",
      expirationMonth: "12",
      expirationYear: "29",
      token: "",
    },
  },
};

const mockUserGroupResponse: UserGroupResponse = {
  isSuccessful: true,
  group: {
    recurringPaymentDisplayName: "TEST Recurring Payment",
    userGroupId: 1,
    name: "test",
    isActive: true,
    createdByHeartlandUserId: null,
    updatedByHeartlandUserId: null,
    redirectOnLogoutOrTimeout: false,
    externalRedirectUrl: "",
    allowUserAdministration: false,
    allowUsersToChangePassword: false,
    passwordChangeExternalUrl: "",
    requireMerchantSelection: false,
    preventVirtualTerminalAccess: false,
    useNewVirtualTerminal: false,
    inAppUserGroupMessage: "",
    mobileCashierRolloutDate: null,
    credentialManagerRolloutDate: null,
    cashierRolloutDate: null,
    assignedMerchants: [],
  },
};

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <NextIntlClientProvider locale="en">{component}</NextIntlClientProvider>
  );
};

describe("ScheduledPaymentDetailContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders successfully when plan is payment plan type", async () => {
    await act(async () => {
      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(mockSuccessfulDetailResponse)}
          userGroupRequest={Promise.resolve(mockUserGroupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    expect(screen.getByShadowText("View Payment Plan")).toBeInTheDocument();
    expect(
      screen.getByShadowText("View a scheduled payment and take actions.")
    ).toBeInTheDocument();

    expect(screen.getByShadowText("Plan Amount:")).toBeInTheDocument();
    expect(screen.getByShadowText("Amount Collected:")).toBeInTheDocument();
    expect(screen.getByShadowText("Schedule Information")).toBeInTheDocument();
    expect(screen.getByShadowText("Payment Information")).toBeInTheDocument();
    expect(screen.getByShadowText("Payor Information")).toBeInTheDocument();
  });

  it("renders correct schedule type", async () => {
    await act(async () => {
      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(mockSuccessfulDetailResponse)}
          userGroupRequest={Promise.resolve(mockUserGroupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    const { result } = renderHook(() =>
      usePaymentPlanScheduleTypeToNames(
        mockSuccessfulDetailResponse.scheduledPaymentDetail.scheduleType
      )
    );

    expect(screen.getAllByShadowText(result.current)).toHaveLength(2);
  });

  it("renders successfully when plan is recurring payment type and config is set", async () => {
    await act(async () => {
      const detailResponse: ScheduledPaymentDetailResponse = {
        isSuccessful: true,
        scheduledPaymentDetail: {
          ...mockSuccessfulDetailResponse.scheduledPaymentDetail,
          planType: 2,
        },
      };

      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(detailResponse)}
          userGroupRequest={Promise.resolve(mockUserGroupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    expect(
      screen.getByShadowText(
        `View ${mockUserGroupResponse.group.recurringPaymentDisplayName ?? "Recurring Payment"}`
      )
    ).toBeInTheDocument();
  });

  it("renders successfully when plan is recurring payment type and config is not set", async () => {
    await act(async () => {
      const detailResponse: ScheduledPaymentDetailResponse = {
        isSuccessful: true,
        scheduledPaymentDetail: {
          ...mockSuccessfulDetailResponse.scheduledPaymentDetail,
          planType: 2,
        },
      };

      const groupResponse: UserGroupResponse = {
        isSuccessful: true,
        group: {
          ...mockUserGroupResponse.group,
          recurringPaymentDisplayName: "",
        },
      };

      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(detailResponse)}
          userGroupRequest={Promise.resolve(groupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    expect(
      screen.getByShadowText(`View Recurring Payment`)
    ).toBeInTheDocument();
  });

  it("renders payment methods card with only primary payment method", async () => {
    await act(async () => {
      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(mockSuccessfulDetailResponse)}
          userGroupRequest={Promise.resolve(mockUserGroupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    expect(screen.getByShadowText(`Payment Methods`)).toBeInTheDocument();
    expect(screen.getByShadowText(`Mastercard Credit`)).toBeInTheDocument();
    expect(screen.getByShadowText(`ending in 5454`)).toBeInTheDocument();
    expect(
      screen.getByShadowText(`Primary Payment Method`)
    ).toBeInTheDocument();
  });

  it("renders payment methods card with secondary payment method", async () => {
    await act(async () => {
      const mockDetailResponse: ScheduledPaymentDetailResponse = {
        isSuccessful: true,
        scheduledPaymentDetail: {
          ...mockSuccessfulDetailResponse.scheduledPaymentDetail,
          secondaryAccount: {
            paymentMethod: PaymentMethod.VISACredit,
            accountLastFour: "3322",
            expirationMonth: "12",
            expirationYear: "29",
            token: "",
          },
        },
      };

      const result = renderWithProvider(
        <ScheduledPaymentDetailContent
          detailRequest={Promise.resolve(mockDetailResponse)}
          userGroupRequest={Promise.resolve(mockUserGroupResponse)}
        />
      );

      await waitForVegaReady(result, 1000);
    });

    expect(screen.getByShadowText(`Payment Methods`)).toBeInTheDocument();
    expect(screen.getByShadowText(`Mastercard Credit`)).toBeInTheDocument();
    expect(screen.getByShadowText(`ending in 5454`)).toBeInTheDocument();
    expect(
      screen.getByShadowText(`Primary Payment Method`)
    ).toBeInTheDocument();

    expect(screen.getByShadowText(`VISA Credit`)).toBeInTheDocument();
    expect(screen.getByShadowText(`ending in 3322`)).toBeInTheDocument();
  });
});
