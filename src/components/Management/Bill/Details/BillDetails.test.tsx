import BillDetails from "@/components/Management/Bill/Details/BillDetails";
import { BillStatus, IMerchantBill } from "@/types/Bill.types";
import { GetMerchantBillResponse } from "@/types/BillResponse";
import {
  IMerchantBillConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { Timezone } from "@/types/enums/Timezone";
import { IUserGroup, UserGroupResponse } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { use } from "react";

// Mock React's use hook
vi.mock("react", async () => {
  const actualReact = await vi.importActual("react");
  return {
    ...actualReact,
    use: vi.fn(),
  };
});

const mockedUse = vi.mocked(use);

// Mock child components
vi.mock("@/components/Management/Bill/Details/BillDetailsContent", () => ({
  default: function MockBillDetailsContent({
    bill,
    configurations,
    userGroup,
    onClose,
    openCustomerSelection,
    openBillImage,
  }: {
    bill: IMerchantBill;
    configurations: IMerchantBillConfiguration;
    userGroup: IUserGroup;
    onClose: VoidFunction;
    openCustomerSelection: VoidFunction;
    openBillImage: VoidFunction;
  }) {
    return (
      <div data-testid="bill-details-content">
        <div data-testid="bill-id">{bill.billId}</div>
        <div data-testid="bill-type">{bill.billType}</div>
        <div data-testid="bill-status">{bill.billStatus}</div>
        <div data-testid="user-group-name">{userGroup.name}</div>
        <div data-testid="config-timezone">{configurations.localTimeZone}</div>
        <button data-testid="close-button" onClick={onClose}>
          Close
        </button>
        <button
          data-testid="customer-selection-button"
          onClick={openCustomerSelection}
        >
          Select Customer
        </button>
        <button data-testid="bill-image-button" onClick={openBillImage}>
          View Bill Image
        </button>
      </div>
    );
  },
}));

vi.mock("@/components/Management/Bill/Details/BillImageModal", () => ({
  default: function MockBillImageModal() {
    return <div data-testid="bill-image-modal" />;
  },
}));

vi.mock("@/components/Transaction/TransactionCustomerSelection", () => ({
  default: function MockTransactionCustomerSelection() {
    return <div data-testid="transaction-customer-selection" />;
  },
}));

vi.mock("@/components/ErrorCard/ErrorCard", () => ({
  default: function MockErrorCard({
    message,
    onClose,
  }: {
    message: string;
    onClose?: VoidFunction;
  }) {
    return (
      <div data-testid="error-card">
        <div data-testid="error-message">{message}</div>
        {onClose && (
          <button data-testid="error-close-button" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    );
  },
}));

// --- Mock data ---

const mockBill: IMerchantBill = {
  billId: 42,
  billType: "Utility",
  billTypeId: "1",
  billStatus: BillStatus.Unpaid,
  amount: 150.0,
  dueDate: "2026-03-31",
  id1: "ACC-001",
  id1IsSearchOnly: false,
  id2IsSearchOnly: false,
  id3IsSearchOnly: false,
  id4IsSearchOnly: false,
  customer: null,
};

const mockConfiguration: IMerchantBillConfiguration = {
  allowBillAmountToBeEdited: true,
  allowBillOverpayment: false,
  isAcceptingBlindPayments: false,
  localTimeZone: Timezone.Eastern,
  maxPaymentAmount: 10000,
  minPaymentAmount: 1,
  multipleBillPaymentsAllowed: true,
  l2DataEnabled: false,
};

const mockUserGroup: IUserGroup = {
  userGroupId: 1,
  name: "Test Group",
  isActive: true,
  createdByHeartlandUserId: null,
  updatedByHeartlandUserId: null,
  redirectOnLogoutOrTimeout: false,
  externalRedirectUrl: "",
  allowUserAdministration: true,
  allowUsersToChangePassword: true,
  passwordChangeExternalUrl: "",
  requireMerchantSelection: false,
  preventVirtualTerminalAccess: false,
  recurringPaymentDisplayName: "Recurring Payment",
  useNewVirtualTerminal: false,
  inAppUserGroupMessage: "",
  mobileCashierRolloutDate: null,
  credentialManagerRolloutDate: null,
  cashierRolloutDate: null,
  assignedMerchants: [],
};

const mockBillSuccess: GetMerchantBillResponse<true> = {
  isSuccessful: true,
  bill: mockBill,
};

const mockConfigSuccess: MerchantConfigurationResult<
  IMerchantBillConfiguration,
  true
> = {
  isSuccessful: true,
  merchantFriendlyName: "Test Merchant",
  merchantConfigValues: mockConfiguration,
};

const mockUserGroupSuccess: UserGroupResponse<true> = {
  isSuccessful: true,
  group: mockUserGroup,
};

const mockBillFailure: GetMerchantBillResponse<false> = {
  isSuccessful: false,
  message: "Failed to load bill data",
};

const mockConfigFailure: MerchantConfigurationResult<
  IMerchantBillConfiguration,
  false
> = {
  isSuccessful: false,
  message: "Failed to load configuration",
};

const mockUserGroupFailure: UserGroupResponse<false> = {
  isSuccessful: false,
  message: "Failed to load user group",
};

// Helper to render the component with all three promise-based props
function renderBillDetails() {
  const billRequest = Promise.resolve(
    mockBillSuccess as GetMerchantBillResponse
  );
  const configurationRequest = Promise.resolve(
    mockConfigSuccess as MerchantConfigurationResult<IMerchantBillConfiguration>
  );
  const userGroupRequest = Promise.resolve(
    mockUserGroupSuccess as UserGroupResponse
  );

  return render(
    <NextIntlClientProvider locale="en">
      <BillDetails
        billRequest={billRequest}
        configurationRequest={configurationRequest}
        userGroupRequest={userGroupRequest}
      />
    </NextIntlClientProvider>
  );
}

describe("BillDetails", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("when all requests are successful", () => {
    it("renders BillDetailsContent and not ErrorCard", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="bill-details-content"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).toBeNull();
    });

    it("passes bill data to BillDetailsContent", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="bill-id"]')
      ).toHaveTextContent("42");
      expect(
        result.container.querySelector('[data-testid="bill-type"]')
      ).toHaveTextContent("Utility");
      expect(
        result.container.querySelector('[data-testid="bill-status"]')
      ).toHaveTextContent(String(BillStatus.Unpaid));
    });

    it("passes configuration data to BillDetailsContent", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="config-timezone"]')
      ).toHaveTextContent(String(Timezone.Eastern));
    });

    it("passes user group data to BillDetailsContent", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="user-group-name"]')
      ).toHaveTextContent("Test Group");
    });

    it("exposes a working onClose callback", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      const closeButton = result.container.querySelector(
        '[data-testid="close-button"]'
      ) as HTMLButtonElement;
      expect(closeButton).not.toBeNull();
      closeButton.click();
      // No error thrown — router push is called internally
    });

    it("exposes a working openCustomerSelection callback", async () => {
      // Use persistent mockReturnValue so re-renders triggered by state
      // changes also receive resolved data from use().
      mockedUse.mockReturnValue(mockBillSuccess);
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess)
        // re-render values after state update
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      const customerSelectionButton = result.container.querySelector(
        '[data-testid="customer-selection-button"]'
      ) as HTMLButtonElement;
      expect(customerSelectionButton).not.toBeNull();
      await act(async () => {
        customerSelectionButton.click();
      });
    });

    it("exposes a working openBillImage callback", async () => {
      // Use additional mocked return values so the re-render after the
      // state update (setBillImageModalOpen) still resolves use() calls.
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess)
        // re-render values after state update
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      const billImageButton = result.container.querySelector(
        '[data-testid="bill-image-button"]'
      ) as HTMLButtonElement;
      expect(billImageButton).not.toBeNull();
      await act(async () => {
        billImageButton.click();
      });
    });
  });

  describe("when billRequest fails", () => {
    it("renders ErrorCard with the bill error message", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillFailure)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load bill data");
      expect(
        result.container.querySelector('[data-testid="bill-details-content"]')
      ).toBeNull();
    });

    it("renders the error close button", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillFailure)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-close-button"]')
      ).not.toBeNull();
    });
  });

  describe("when configurationRequest fails", () => {
    it("renders ErrorCard with the configuration error message", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigFailure)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load configuration");
      expect(
        result.container.querySelector('[data-testid="bill-details-content"]')
      ).toBeNull();
    });
  });

  describe("when userGroupRequest fails", () => {
    it("renders ErrorCard with the user group error message", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillSuccess)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupFailure);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("Failed to load user group");
      expect(
        result.container.querySelector('[data-testid="bill-details-content"]')
      ).toBeNull();
    });
  });

  describe("when multiple requests fail", () => {
    it("renders ErrorCard with concatenated error messages for bill and config failures", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillFailure)
        .mockReturnValueOnce(mockConfigFailure)
        .mockReturnValueOnce(mockUserGroupSuccess);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent(
        "Failed to load bill data, Failed to load configuration"
      );
    });

    it("renders ErrorCard with concatenated error messages for bill and user group failures", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillFailure)
        .mockReturnValueOnce(mockConfigSuccess)
        .mockReturnValueOnce(mockUserGroupFailure);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent(
        "Failed to load bill data, Failed to load user group"
      );
    });

    it("renders ErrorCard with all three error messages when all requests fail", async () => {
      mockedUse
        .mockReturnValueOnce(mockBillFailure)
        .mockReturnValueOnce(mockConfigFailure)
        .mockReturnValueOnce(mockUserGroupFailure);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent(
        "Failed to load bill data, Failed to load configuration, Failed to load user group"
      );
    });
  });

  describe("when all requests fail with undefined messages", () => {
    it("renders ErrorCard with an empty message when all failure messages are undefined", async () => {
      // useConcatNonEmptyString filters out falsy values and returns "".
      // The ?? operator does not coerce "" to the fallback, so ErrorCard
      // receives an empty string rather than the fallback text.
      const billFailureNoMessage: GetMerchantBillResponse<false> = {
        isSuccessful: false,
        message: undefined as unknown as string,
      };
      const configFailureNoMessage: MerchantConfigurationResult<
        IMerchantBillConfiguration,
        false
      > = {
        isSuccessful: false,
        message: undefined as unknown as string,
      };
      const userGroupFailureNoMessage: UserGroupResponse<false> = {
        isSuccessful: false,
        message: undefined as unknown as string,
      };

      mockedUse
        .mockReturnValueOnce(billFailureNoMessage)
        .mockReturnValueOnce(configFailureNoMessage)
        .mockReturnValueOnce(userGroupFailureNoMessage);

      const result = renderBillDetails();
      await waitForVegaReady(result, 500);

      expect(
        result.container.querySelector('[data-testid="error-card"]')
      ).not.toBeNull();
      expect(
        result.container.querySelector('[data-testid="bill-details-content"]')
      ).toBeNull();
      // All messages were undefined so useConcatNonEmptyString returns "".
      expect(
        result.container.querySelector('[data-testid="error-message"]')
      ).toHaveTextContent("");
    });
  });
});
