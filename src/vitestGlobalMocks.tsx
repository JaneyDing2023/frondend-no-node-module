import React from "react";
import { vi } from "vitest";
import { Timezone } from "./types/enums/Timezone";

export {};

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    redirect: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: vi.fn(),
  Link: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={`/en${href}`} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/app/[locale]/auth/client", () => ({
  authClient: {
    baseURL: "http://localhost",
    basePath: "/vtplus/api/auth",
    useSession: vi.fn().mockReturnValue({
      data: {
        user: {
          userName: "testUser",
        },
      },
      isPending: false,
      error: null,
    }),
    signIn: {
      oauth2: vi.fn(),
    },
    signOut: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    redirect: vi.fn(),
    refresh: vi.fn(),
  }),
  useParams: vi
    .fn()
    .mockReturnValue({ locale: "en", merchant: "Test Merchant" }),
  usePathname: () => "/billpay",
  useSearchParams: vi.fn().mockReturnValue({
    get: vi.fn((x) => {
      switch (x) {
        case "accountLastFour":
          return "2233";
        case "paymentMethod":
          return "7";
      }
    }),
  }),
  useSelectedLayoutSegment: vi.fn().mockReturnValue(""),
  useSelectedLayoutSegments: vi.fn().mockReturnValue([]),
}));

vi.mock("@/hooks/useBasePageSearchParam", () => ({
  useBasePageSearchParams: vi.fn().mockReturnValue(new URLSearchParams()),
  useBasePageSearchParamsDispatch: vi.fn(),
}));

vi.mock("@/components/images/SuccessCircleCheck", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/SearchCircleIcon", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/SampleCheck", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/SampleCheckBusiness", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/DeleteCircleTrash", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/FailedCircleX", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/ACH", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/AmericanExpress", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/Discover", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/Mastercard", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/JCB", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/Visa", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/UnknownCard", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/UnlockUserIcon", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/WarningExclamation", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/CardCircleIcon", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/components/images/ClockCircleIcon", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/app/api/BillTypeActions", () => ({
  getBillTypeVersion() {
    return Promise.resolve({
      isSuccessful: true,
      billTypeVersion: {
        amount: {
          label: "Payment Amount",
          dropdownList: "",
          isRequired: false,
          isDropdown: false,
          regex: "",
        },
        identifier1: {
          label: "Invoice Number",
          selectionList: "",
          isRequired: false,
          isDropdown: false,
          regex: "",
          searchable: false,
          mustMatchSearchTerm: false,
          requiredForSearch: false,
          allowForBillRegistration: false,
          isSearchOnly: false,
        },
      },
    });
  },
  getPaymentBillTypes() {
    return Promise.resolve({
      isSuccessful: true,
      billTypeVersion: {
        amount: {
          label: "Payment Amount",
          dropdownList: "",
          isRequired: false,
          isDropdown: false,
          regex: "",
        },
        identifier1: {
          label: "Invoice Number",
          selectionList: "",
          isRequired: false,
          isDropdown: false,
          regex: "",
          searchable: false,
          mustMatchSearchTerm: false,
          requiredForSearch: false,
          allowForBillRegistration: false,
          isSearchOnly: false,
        },
      },
    });
  },
}));

vi.mock(
  "@/app/api/configurations/merchantConfigurations/MerchantConfigurationActions",
  () => ({
    getMinMaxAmountConfigurations() {
      return Promise.resolve({
        isSuccessful: true,
        merchantConfigValues: {
          minPaymentAmount: 0,
          maxPaymentAmount: 1000,
        },
      });
    },
    getMerchantBillConfiguration() {
      return Promise.resolve({
        isSuccessful: true,
        merchantConfigValues: {
          allowBillAmountToBeEdited: true,
          allowBillOverpayment: true,
          isAcceptingBlindPayments: true,
          localTimeZone: Timezone.Central,
          maxPaymentAmount: 0,
          minPaymentAmount: 250,
          multipleBillPaymentsAllowed: true,
          l2DataEnabled: true,
        },
      });
    },
  })
);

vi.mock("@/components/Transaction/TransactionBillEntry", () => ({
  default: function TransactionBillEntry({
    footer,
  }: {
    footer: React.ReactElement;
  }) {
    return (
      <div>
        <div>Mocked TransactionBillEntry</div>
        {footer}
      </div>
    );
  },
}));
