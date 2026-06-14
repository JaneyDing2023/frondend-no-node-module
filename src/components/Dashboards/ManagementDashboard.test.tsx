import { IProfile } from "@/types/IProfile";
import { ClaimType } from "@/types/enums/ClaimType";
import { ConfigurationKey } from "@/types/enums/ConfigurationKey";
import { Role } from "@/types/enums/Role";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ManagementDashboard from "./ManagementDashboard";

/**
 * ManagementDashboard Test Suite
 *
 * This test suite validates that each quick action in the ManagementDashboard renders correctly
 * based on user roles, claims, and merchant configuration values. The tests do NOT mock
 * routeAuthorizationMap, but instead mock its dependencies (getMerchantBooleanConfiguration
 * and getUserGroupConfiguration) to test the real authorization logic.
 *
 * Test Coverage:
 * - BillTypes Action: Role-based (GroupAdmin, MerchantAdmin)
 * - BillUpload Action: Role-based + merchant config (IsAcceptingBlindPayments must be false)
 * - ManageBills Action: Claim-based (ManageBills) + merchant config (IsAcceptingBlindPayments must be false)
 * - Forms Action: Claim-based (CreatePaymentPlanInMerchantView) + merchant config (AllowPaymentPlans OR AllowRecurringPayments)
 * - UserManagement Action: Role-based (GroupAdmin, MerchantAdmin) + user group config (allowUserAdministration must be true)
 * - Maintenance Action: Role-based (GroupAdmin, MerchantAdmin)
 * - PayorFields Action: Role-based (GroupAdmin, MerchantAdmin)
 * - ReceiptText Action: Role-based (GroupAdmin, MerchantAdmin)
 * - Quick Action Groups: Validates group visibility based on contained actions
 * - Impersonation: Tests profile selection when impersonation cookie is present
 * - All Role Variations: Tests all possible Role enum values
 * - Edge Cases: null session, missing profile, empty configurations
 */

// Mock the server-side dependencies
vi.mock("@/helperFunctions/getApiAuthorizationDetails", () => ({
  default: vi.fn(),
}));

vi.mock("@/app/api/MiddlewareActions", () => ({
  getMerchantBooleanConfiguration: vi.fn(),
  getUserGroupConfiguration: vi.fn(),
}));

// Mock the QuickAction components
vi.mock("../QuickActions/Management/BillTypesQuickAction", () => ({
  default: function BillTypesQuickAction() {
    return <div data-testid="bill-types-action">Bill Types</div>;
  },
}));

vi.mock("../QuickActions/Management/BillUploadQuickAction", () => ({
  default: function BillUploadQuickAction() {
    return <div data-testid="bill-upload-action">Bill Upload</div>;
  },
}));

vi.mock("../QuickActions/Management/FormsQuickAction", () => ({
  default: function FormsQuickAction() {
    return <div data-testid="forms-action">Forms</div>;
  },
}));

vi.mock("../QuickActions/Management/MaintenanceEventsQuickAction", () => ({
  default: function MaintenanceEventsQuickAction() {
    return <div data-testid="maintenance-action">Maintenance</div>;
  },
}));

vi.mock("../QuickActions/Management/ManageBillsQuickAction", () => ({
  default: function ManageBillQuickAction() {
    return <div data-testid="manage-bills-action">Manage Bills</div>;
  },
}));

vi.mock("../QuickActions/Management/PayorFieldsQuickAction", () => ({
  default: function PayorFieldsQuickAction() {
    return <div data-testid="payor-fields-action">Payor Fields</div>;
  },
}));

vi.mock("../QuickActions/Management/ReceiptTextQuickAction", () => ({
  default: function ReceiptTextQuickAction() {
    return <div data-testid="receipt-text-action">Receipt Text</div>;
  },
}));

vi.mock("../QuickActions/Management/UserManagementQuickAction", () => ({
  default: function UserManagementQuickAction({
    merchant,
  }: {
    merchant: string;
  }) {
    return (
      <div data-testid="user-management-action">
        User Management: {merchant}
      </div>
    );
  },
}));

vi.mock("../QuickActions/QuickActionsGroup", () => ({
  QuickActionsGroup: function QuickActionsGroup({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) {
    return (
      <div data-testid={`group-${title.toLowerCase().replace(/\s+/g, "-")}`}>
        <h2>{title}</h2>
        {children}
      </div>
    );
  },
}));

vi.mock("../Wrappers/VegaFlexWrapper/VegaFlexWrapper", () => ({
  default: function VegaFlexWrapper({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div data-testid="vega-flex-wrapper">{children}</div>;
  },
}));

import { Session } from "@/app/[locale]/auth/configuration";
import {
  getMerchantBooleanConfiguration,
  getUserGroupConfiguration,
} from "@/app/api/MiddlewareActions";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import { screen } from "@testing-library/react";

describe("ManagementDashboard", () => {
  const mockCookies = () => ({
    has: vi.fn(() => false),
    get: vi.fn(),
  });

  const createSession = (profile: Partial<IProfile>): Session => ({
    user: {
      id: "usr_1",
      email: "test@example.com",
      emailVerified: false,
      name: "Test User",
      userId: 1,
      merchant: "testmerchant",
      providerAccountId: "prov_1",
      userName: "Test User",
      profiles: [
        {
          userId: 1,
          userName: "testuser",
          firstName: "Test",
          lastName: "User",
          role: profile.role ?? Role.None,
          claims: profile.claims ?? [],
          userGroupId: profile.userGroupId ?? 1,
        },
      ],
    },
    session: {
      id: "",
      createdAt: new Date(0),
      updatedAt: new Date(0),
      userId: 0,
      expiresAt: new Date(0),
      token: "",
      ipAddress: undefined,
      userAgent: undefined,
    },
  });

  const params = { merchant: "testmerchant", locale: "en" };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("BillTypes Action", () => {
    it("renders for GroupAdmin", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("bill-types-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin", async () => {
      const session = createSession({ role: Role.MerchantAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("bill-types-action")).toBeInTheDocument();
    });

    it("does not render for Cashier", async () => {
      const session = createSession({ role: Role.Cashier });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
    });

    it("does not render for None role", async () => {
      const session = createSession({ role: Role.None });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
    });
  });

  describe("BillUpload Action", () => {
    it("renders for GroupAdmin when blind payments are disabled", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("bill-upload-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin when blind payments are disabled", async () => {
      const session = createSession({ role: Role.MerchantAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("bill-upload-action")).toBeInTheDocument();
    });

    it("does not render for GroupAdmin when blind payments are enabled", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: true,
        },
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("bill-upload-action")
      ).not.toBeInTheDocument();
    });

    it("does not render for Cashier even when blind payments are disabled", async () => {
      const session = createSession({ role: Role.Cashier });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("bill-upload-action")
      ).not.toBeInTheDocument();
    });

    it("does not render when merchant configuration fetch fails", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: false,
        message: "Error fetching config",
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("bill-upload-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("ManageBills Action", () => {
    it("renders when user has ManageBills claim and blind payments are disabled", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ManageBills],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("manage-bills-action")).toBeInTheDocument();
    });

    it("does not render when user has ManageBills claim but blind payments are enabled", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ManageBills],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
    });

    it("does not render when user lacks ManageBills claim", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ViewPaymentPlans],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
    });

    it("does not render when both conditions are not met (no claim and blind payments enabled)", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("Forms Action", () => {
    it("renders when user has CreatePaymentPlanInMerchantView claim and AllowPaymentPlans is true", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.CreatePaymentPlanInMerchantView],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("forms-action")).toBeInTheDocument();
    });

    it("renders when user has CreatePaymentPlanInMerchantView claim and AllowRecurringPayments is true", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.CreatePaymentPlanInMerchantView],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.AllowPaymentPlans]: false,
          [ConfigurationKey.AllowRecurringPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("forms-action")).toBeInTheDocument();
    });

    it("renders when user has CreatePaymentPlanInMerchantView claim and both configs are true", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.CreatePaymentPlanInMerchantView],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("forms-action")).toBeInTheDocument();
    });

    it("does not render when user has claim but both configs are false", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.CreatePaymentPlanInMerchantView],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.AllowPaymentPlans]: false,
          [ConfigurationKey.AllowRecurringPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("forms-action")).not.toBeInTheDocument();
    });

    it("does not render when user lacks CreatePaymentPlanInMerchantView claim", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ViewPaymentPlans],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("forms-action")).not.toBeInTheDocument();
    });

    it("does not render when merchant configuration fetch fails", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.CreatePaymentPlanInMerchantView],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: false,
        message: "Error",
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("forms-action")).not.toBeInTheDocument();
    });
  });

  describe("UserManagement Action", () => {
    it("renders for GroupAdmin when userGroup allows user administration", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        userGroupId: 123,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 123,
          allowUserAdministration: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("user-management-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin when userGroup allows user administration", async () => {
      const session = createSession({
        role: Role.MerchantAdmin,
        userGroupId: 456,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 456,
          allowUserAdministration: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("user-management-action")).toBeInTheDocument();
    });

    it("does not render for GroupAdmin when userGroup disallows user administration", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        userGroupId: 789,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 789,
          allowUserAdministration: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });

    it("does not render for Cashier even when userGroup allows user administration", async () => {
      const session = createSession({
        role: Role.Cashier,
        userGroupId: 999,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 999,
          allowUserAdministration: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });

    it("does not render when userGroup fetch fails", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        userGroupId: 111,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: false,
        message: "Error fetching user group",
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });

    it("does not render when userGroupId is missing", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        userGroupId: 0,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("Maintenance Action", () => {
    it("renders for GroupAdmin", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("maintenance-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin", async () => {
      const session = createSession({ role: Role.MerchantAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("maintenance-action")).toBeInTheDocument();
    });

    it("does not render for Cashier", async () => {
      const session = createSession({ role: Role.Cashier });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("maintenance-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("PayorFields Action", () => {
    it("renders for GroupAdmin", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("payor-fields-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin", async () => {
      const session = createSession({ role: Role.MerchantAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("payor-fields-action")).toBeInTheDocument();
    });

    it("does not render for Cashier", async () => {
      const session = createSession({ role: Role.Cashier });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("payor-fields-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("ReceiptText Action", () => {
    it("renders for GroupAdmin", async () => {
      const session = createSession({ role: Role.GroupAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("receipt-text-action")).toBeInTheDocument();
    });

    it("renders for MerchantAdmin", async () => {
      const session = createSession({ role: Role.MerchantAdmin });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("receipt-text-action")).toBeInTheDocument();
    });

    it("does not render for Cashier", async () => {
      const session = createSession({ role: Role.Cashier });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("receipt-text-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("Quick Action Groups", () => {
    it("renders Bill Management group when actions are present", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        claims: [ClaimType.ManageBills],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("group-bill-management")).toBeInTheDocument();
    });

    it("does not render Bill Management group when no actions are authorized", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("group-bill-management")
      ).not.toBeInTheDocument();
    });

    it("renders Users group when user management is authorized", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        userGroupId: 123,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 123,
          allowUserAdministration: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("group-users")).toBeInTheDocument();
    });

    it("does not render Users group when user management is not authorized", async () => {
      const session = createSession({
        role: Role.Cashier,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.queryByTestId("group-users")).not.toBeInTheDocument();
    });

    it("renders Administration group when admin actions are authorized", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(screen.getByTestId("group-administration")).toBeInTheDocument();
    });

    it("does not render Administration group when no admin actions are authorized", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ManageBills],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("group-administration")
      ).not.toBeInTheDocument();
    });
  });

  describe("Impersonation", () => {
    it("uses impersonated user profile when cookie is present", async () => {
      const mockCookiesWithImpersonation = {
        has: vi.fn((key: string) => key === "ImpersonatedUserId"),
        get: vi.fn((key: string) =>
          key === "ImpersonatedUserId" ? { value: "2" } : undefined
        ),
      };

      const session: Session = {
        user: {
          userName: "Admin User",
          userId: 1,
          profiles: [
            {
              userId: 1,
              userName: "admin",
              firstName: "Admin",
              lastName: "User",
              role: Role.Admin,
              claims: [],
              userGroupId: 1,
            } as IProfile,
            {
              userId: 2,
              userName: "cashier",
              firstName: "Impersonated",
              lastName: "User",
              role: Role.Cashier,
              claims: [ClaimType.ManageBills],
              userGroupId: 2,
            } as IProfile,
          ],
          id: "",
          email: "",
          emailVerified: false,
          name: "",
          merchant: "",
          providerAccountId: "",
        },
        session: {
          id: "",
          createdAt: new Date(0),
          updatedAt: new Date(0),
          userId: 0,
          expiresAt: new Date(0),
          token: "",
          ipAddress: undefined,
          userAgent: undefined,
        },
      };
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookiesWithImpersonation,
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // Should render based on Cashier role (impersonated), not Admin
      expect(screen.getByTestId("manage-bills-action")).toBeInTheDocument();
      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
    });
  });

  describe("Multiple roles and claims combinations", () => {
    it("renders all authorized actions for GroupAdmin with ManageBills claim", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        claims: [
          ClaimType.ManageBills,
          ClaimType.CreatePaymentPlanInMerchantView,
        ],
        userGroupId: 123,
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: true,
        },
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: {
          userGroupId: 123,
          allowUserAdministration: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // Bill Management group actions
      expect(screen.getByTestId("manage-bills-action")).toBeInTheDocument();
      expect(screen.getByTestId("bill-upload-action")).toBeInTheDocument();
      expect(screen.getByTestId("bill-types-action")).toBeInTheDocument();

      // Users group actions
      expect(screen.getByTestId("user-management-action")).toBeInTheDocument();

      // Administration group actions
      expect(screen.getByTestId("maintenance-action")).toBeInTheDocument();
      expect(screen.getByTestId("payor-fields-action")).toBeInTheDocument();
      expect(screen.getByTestId("receipt-text-action")).toBeInTheDocument();
      expect(screen.getByTestId("forms-action")).toBeInTheDocument();
    });

    it("renders only claim-based actions for Cashier with multiple claims", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [
          ClaimType.ManageBills,
          ClaimType.CreatePaymentPlanInMerchantView,
        ],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: false,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // Should see claim-based actions
      expect(screen.getByTestId("manage-bills-action")).toBeInTheDocument();
      expect(screen.getByTestId("forms-action")).toBeInTheDocument();

      // Should NOT see admin-only actions
      expect(
        screen.queryByTestId("bill-upload-action")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("maintenance-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("payor-fields-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("receipt-text-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });

    it("renders no actions for user without required roles or claims", async () => {
      const session = createSession({
        role: Role.Cashier,
        claims: [ClaimType.ViewPaymentPlans],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {
          [ConfigurationKey.IsAcceptingBlindPayments]: false,
          [ConfigurationKey.AllowPaymentPlans]: true,
          [ConfigurationKey.AllowRecurringPayments]: true,
        },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("bill-upload-action")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
      expect(screen.queryByTestId("forms-action")).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("maintenance-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("payor-fields-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("receipt-text-action")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("user-management-action")
      ).not.toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    it("handles null session gracefully", async () => {
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session: null,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // No actions should render with null session
      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
    });

    it("handles missing profile in session", async () => {
      const session: Session = {
        user: {
          userName: "Test User",
          userId: 999,
          profiles: [],
          id: "",
          email: "",
          emailVerified: false,
          name: "",
          merchant: "",
          providerAccountId: "",
        },
        session: {
          id: "",
          createdAt: new Date(0),
          updatedAt: new Date(0),
          userId: 0,
          expiresAt: new Date(0),
          token: "",
          ipAddress: undefined,
          userAgent: undefined,
        },
      };

      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // No actions should render without profile
      expect(
        screen.queryByTestId("manage-bills-action")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("bill-types-action")).not.toBeInTheDocument();
    });

    it("handles empty merchant configuration values", async () => {
      const session = createSession({
        role: Role.GroupAdmin,
        claims: [ClaimType.ManageBills],
      });
      (
        getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        session,
        token: { accessToken: "token" },
        store: mockCookies(),
      });
      (
        getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        merchantConfigValues: {},
      });
      (
        getUserGroupConfiguration as unknown as ReturnType<typeof vi.fn>
      ).mockResolvedValue({
        isSuccessful: true,
        group: { allowUserAdministration: true },
      });

      render(await ManagementDashboard({ merchant: params.merchant }));

      // Admin role actions should still render
      expect(screen.getByTestId("bill-types-action")).toBeInTheDocument();
      expect(screen.getByTestId("maintenance-action")).toBeInTheDocument();

      // When IsAcceptingBlindPayments is undefined, it's falsy, so not(falsy) = true
      // This means ManageBills and BillUpload should render if user has the role/claim
      expect(screen.getByTestId("manage-bills-action")).toBeInTheDocument();
      expect(screen.getByTestId("bill-upload-action")).toBeInTheDocument();
    });
  });

  describe("All role variations", () => {
    const testRoles = [
      { role: Role.None, shouldRenderAdmin: false },
      { role: Role.Merchant, shouldRenderAdmin: false },
      { role: Role.ApplicationAdmin, shouldRenderAdmin: false },
      { role: Role.Admin, shouldRenderAdmin: false },
      { role: Role.Cashier, shouldRenderAdmin: false },
      { role: Role.AdvancedCashier, shouldRenderAdmin: false },
      { role: Role.MerchantAdmin, shouldRenderAdmin: true },
      { role: Role.Reporting, shouldRenderAdmin: false },
      { role: Role.CashierPlus, shouldRenderAdmin: false },
      { role: Role.ReportingAdvancedCashier, shouldRenderAdmin: false },
      { role: Role.GroupAdmin, shouldRenderAdmin: true },
    ];

    testRoles.forEach(({ role, shouldRenderAdmin }) => {
      it(`${shouldRenderAdmin ? "renders" : "does not render"} admin actions for role ${Role[role]}`, async () => {
        const session = createSession({ role });
        (
          getApiAuthorizationDetails as unknown as ReturnType<typeof vi.fn>
        ).mockResolvedValue({
          session,
          token: { accessToken: "token" },
          store: mockCookies(),
        });
        (
          getMerchantBooleanConfiguration as unknown as ReturnType<typeof vi.fn>
        ).mockResolvedValue({
          isSuccessful: true,
          merchantConfigValues: {},
        });

        render(await ManagementDashboard({ merchant: params.merchant }));

        if (shouldRenderAdmin) {
          expect(screen.getByTestId("bill-types-action")).toBeInTheDocument();
          expect(screen.getByTestId("maintenance-action")).toBeInTheDocument();
          expect(screen.getByTestId("payor-fields-action")).toBeInTheDocument();
          expect(screen.getByTestId("receipt-text-action")).toBeInTheDocument();
        } else {
          expect(
            screen.queryByTestId("bill-types-action")
          ).not.toBeInTheDocument();
          expect(
            screen.queryByTestId("maintenance-action")
          ).not.toBeInTheDocument();
          expect(
            screen.queryByTestId("payor-fields-action")
          ).not.toBeInTheDocument();
          expect(
            screen.queryByTestId("receipt-text-action")
          ).not.toBeInTheDocument();
        }
      });
    });
  });
});
