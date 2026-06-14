import CustomerDetailsContent from "@/components/Customer/Details/CustomerDetailsContent";
import { ICustomer } from "@/types/ICustomer";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useParams } from "next/navigation";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

// Mock the i18n navigation
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock Next.js navigation hooks
vi.mock("next/navigation", () => ({
  useParams: vi.fn(),
}));

// Mock the useCountryNames hook
vi.mock("@/hooks/useCountryNames", () => ({
  __esModule: true,
  default: () => [
    [], // countries array
    [], // countryNames array
    vi.fn((code: string) => {
      const countryMap: { [key: string]: string } = {
        US: "United States",
        CA: "Canada",
        GB: "United Kingdom",
      };
      return countryMap[code] || code;
    }),
  ],
}));

// Mock child components
vi.mock("@/components/Common/PageHeader", () => ({
  default: function PageHeader({
    textPrimary,
    textSecondary,
  }: {
    textPrimary: string;
    textSecondary: string;
  }) {
    return (
      <div data-testid="page-header">
        <div data-testid="header-primary">{textPrimary}</div>
        <div data-testid="header-secondary">{textSecondary}</div>
      </div>
    );
  },
}));

vi.mock("../CustomerDisplay", () => ({
  default: function CustomerDisplay({
    customer,
    country,
  }: {
    customer: ICustomer;
    country: string;
  }) {
    return (
      <div data-testid="customer-display">
        <div data-testid="customer-name">
          {customer.firstName} {customer.lastName}
        </div>
        <div data-testid="customer-country">{country}</div>
      </div>
    );
  },
}));

describe("CustomerDetailsContent", () => {
  const mockPush = vi.fn();
  const mockOnCancel = vi.fn();

  const mockCustomer: ICustomer = {
    customerId: 123,
    firstName: "John",
    middleName: "A",
    lastName: "Doe",
    email: "john.doe@example.com",
    mobilePhone: "555-0123",
    mobilePhoneCountry: "US",
    preferredContactMethod: "Email",
    merchantCustomerId: "CUST001",
    createDateUTC: new Date("2023-01-01T00:00:00Z"),
    address: "123 Main St",
    city: "Anytown",
    state: "CA",
    country: "US",
    postal: "12345",
    phone: "555-0123",
    phoneCountry: "US",
  };

  const mockParams = {
    locale: "en",
    merchant: "test-merchant",
    id: "123",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useParams as MockedFunction<typeof useParams>).mockReturnValue(mockParams);
  });

  // Mock the router before each test
  const mockRouterModule = {
    useRouter: vi.fn(() => ({
      push: mockPush,
    })),
  };

  beforeEach(() => {
    vi.doMock("@/i18n/navigation", () => mockRouterModule);
  });

  const renderComponent = (
    customer: ICustomer = mockCustomer,
    headerSlotRender?: (children: React.ReactNode) => React.ReactNode,
    onCancel: VoidFunction = mockOnCancel
  ) => {
    const messages = {
      // Add any required translation keys here
    };

    return render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <CustomerDetailsContent
          customer={customer}
          headerSlotRender={headerSlotRender}
          onCancel={onCancel}
        />
      </NextIntlClientProvider>
    );
  };

  describe("Component Rendering", () => {
    it("renders correctly with customer data", async () => {
      const result = renderComponent();
      await waitForVegaReady(result);

      // Check if CustomerDisplay is rendered with correct props
      expect(screen.getByTestId("customer-display")).toBeInTheDocument();
      expect(screen.getByTestId("customer-name")).toHaveTextContent("John Doe");
      expect(screen.getByTestId("customer-country")).toHaveTextContent(
        "United States"
      );
    });

    it("renders without headerSlotRender when not provided", async () => {
      const result = renderComponent();
      await waitForVegaReady(result);

      // Header should not be rendered when headerSlotRender is not provided
      expect(screen.queryByTestId("page-header")).not.toBeInTheDocument();
    });

    it("renders with headerSlotRender when provided", async () => {
      const headerSlotRender = (children: React.ReactNode) => (
        <div data-testid="header-wrapper">{children}</div>
      );

      const result = renderComponent(mockCustomer, headerSlotRender);
      await waitForVegaReady(result);

      // Header should be rendered when headerSlotRender is provided
      expect(screen.getByTestId("header-wrapper")).toBeInTheDocument();
      expect(screen.getByTestId("page-header")).toBeInTheDocument();
      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "John Doe Detail Summary"
      );
      expect(screen.getByTestId("header-secondary")).toHaveTextContent(
        `View John's customer summary below.`
      );
    });

    it("handles missing customer names gracefully in header", async () => {
      const customerWithoutNames: ICustomer = {
        ...mockCustomer,
        firstName: "",
        lastName: "",
      };

      const headerSlotRender = (children: React.ReactNode) => (
        <div data-testid="header-wrapper">{children}</div>
      );

      const result = renderComponent(customerWithoutNames, headerSlotRender);
      await waitForVegaReady(result);

      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Detail Summary"
      );
      expect(screen.getByTestId("header-secondary")).toHaveTextContent(
        "View 's customer summary below."
      );
    });

    it("renders action buttons correctly", async () => {
      const result = renderComponent();
      await waitForVegaReady(result);

      // Check for Close button
      const closeButton = screen.getByShadowRole("button", { name: "Close" });
      expect(closeButton).toBeInTheDocument();

      // Check for Edit Customer button
      const editButton = screen.getByShadowRole("button", {
        name: "Edit Customer",
      });
      expect(editButton).toBeInTheDocument();
    });
  });

  describe("Country Handling", () => {
    it("displays correct country name for known country code", async () => {
      const customerWithUSCountry: ICustomer = {
        ...mockCustomer,
        country: "US",
      };

      const result = renderComponent(customerWithUSCountry);
      await waitForVegaReady(result);

      expect(screen.getByTestId("customer-country")).toHaveTextContent(
        "United States"
      );
    });

    it("displays country code for unknown country", async () => {
      const customerWithUnknownCountry: ICustomer = {
        ...mockCustomer,
        country: "XX",
      };

      const result = renderComponent(customerWithUnknownCountry);
      await waitForVegaReady(result);

      expect(screen.getByTestId("customer-country")).toHaveTextContent("XX");
    });

    it("handles missing country gracefully", async () => {
      const customerWithoutCountry: ICustomer = {
        ...mockCustomer,
        country: "",
      };

      const result = renderComponent(customerWithoutCountry);
      await waitForVegaReady(result);

      expect(screen.getByTestId("customer-country")).toHaveTextContent("N/A");
    });
  });
});
