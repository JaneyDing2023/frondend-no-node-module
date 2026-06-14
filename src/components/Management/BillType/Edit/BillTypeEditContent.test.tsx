import BillTypeEditContent from "@/components/Management/BillType/Edit/BillTypeEditContent";
import { IBillTypePaymentsDisabledMessage } from "@/types/billTypes";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";

// Mock the API actions
vi.mock("@/app/api/BillTypeActions", () => ({
  updatePaymentsDisabled: vi.fn(),
}));

// Mock navigation hooks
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

// Mock child components to focus on BillTypeEditContent logic
vi.mock("@/components/Common/PageHeaderWithBackButton", () => ({
  default: function MockPageHeaderWithBackButton({
    textPrimary,
    textSecondary,
    buttonToolTip,
    onClick,
  }: {
    textPrimary: string;
    textSecondary: string;
    buttonToolTip: string;
    onClick: () => void;
  }) {
    return (
      <div data-testid="page-header-with-back-button">
        <div data-testid="header-primary">{textPrimary}</div>
        <div data-testid="header-secondary">{textSecondary}</div>
        <div data-testid="header-tooltip">{buttonToolTip}</div>
        <button data-testid="back-button" onClick={onClick}>
          Back
        </button>
      </div>
    );
  },
}));

vi.mock("@/components/images/WarningExclamation", () => ({
  default: function MockWarningExclamation() {
    return <div data-testid="warning-exclamation">⚠️</div>;
  },
}));

vi.mock("./BillTypeSaveModal", () => ({
  default: function MockBillTypeSaveModal({
    modalOpen,
    billTypeName,
    paymentsDisabled,
    errorText,
    progressState,
    setOpen,
    onTryAgain,
  }: {
    modalOpen: boolean;
    billTypeName: string;
    paymentsDisabled: boolean;
    errorText: string;
    progressState: number;
    setOpen: (value: boolean) => void;
    onTryAgain: () => void;
  }) {
    return (
      <div data-testid="bill-type-save-modal">
        <div data-testid="modal-open">{modalOpen.toString()}</div>
        <div data-testid="modal-bill-type-name">{billTypeName}</div>
        <div data-testid="modal-payments-disabled">
          {paymentsDisabled.toString()}
        </div>
        <div data-testid="modal-error-text">{errorText}</div>
        <div data-testid="modal-progress-state">{progressState}</div>
        <button data-testid="modal-set-open" onClick={() => setOpen(false)}>
          Close Modal
        </button>
        <button data-testid="modal-try-again" onClick={onTryAgain}>
          Try Again
        </button>
      </div>
    );
  },
}));

describe("BillTypeEditContent", () => {
  const defaultProps = {
    billTypeId: 123,
    billTypeName: "Test Bill Type",
    paymentsDisabled: false,
    paymentsDisabledMessages: [] as IBillTypePaymentsDisabledMessage[],
  };

  const renderComponent = (props: Partial<typeof defaultProps> = {}) => {
    const finalProps = { ...defaultProps, ...props };
    return render(
      <NextIntlClientProvider locale="en">
        <BillTypeEditContent {...finalProps} />
      </NextIntlClientProvider>
    );
  };

  describe("Page Header Rendering", () => {
    it("displays correct bill type name in page header", async () => {
      const result = renderComponent({
        billTypeName: "Electric Bill",
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Edit Bill Type 'Electric Bill'"
      );
    });

    it("displays correct secondary header text", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-secondary")).toHaveTextContent(
        "Enable or disable payment, and add disable messages in multiple languages"
      );
    });

    it("displays correct back button tooltip", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-tooltip")).toHaveTextContent(
        "This will discard unsaved changes and return to the previous page."
      );
    });

    it("handles very long bill type names", async () => {
      const longName = "A".repeat(100);
      const result = renderComponent({
        billTypeName: longName,
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        `Edit Bill Type '${longName}'`
      );
    });

    it("handles bill type names with special characters", async () => {
      const specialName = "Bill & Co. (Utilities) - Electric";
      const result = renderComponent({
        billTypeName: specialName,
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        `Edit Bill Type '${specialName}'`
      );
    });
  });

  describe("Accept Payments Toggle", () => {
    it("shows toggle as enabled when payments are not disabled", async () => {
      const result = renderComponent({
        paymentsDisabled: false,
      });
      await waitForVegaReady(result, 1000);

      const toggle = result.container.querySelector(
        'vega-toggle-switch[data-vega-form="paymentsEnabled"]'
      );
      expect(toggle).toBeInTheDocument();
      expect(toggle).toHaveAttribute("label", "Enabled");
    });

    it("shows toggle as disabled when payments are disabled", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
      });
      await waitForVegaReady(result, 1000);

      const toggle = result.container.querySelector(
        'vega-toggle-switch[data-vega-form="paymentsEnabled"]'
      );
      expect(toggle).toBeInTheDocument();
      expect(toggle).toHaveAttribute("label", "Disabled");
    });

    it("displays correct Accept Payments section text", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 1000);

      expect(screen.getByShadowText("Accept Payments")).toBeDefined();
      expect(
        screen.getByShadowText(
          "If enabled, users can pay bills of this bill type. If disabled, users will see the message you supply."
        )
      ).toBeDefined();
    });
  });

  describe("Disabled Messages Section", () => {
    it("does not show disabled messages section when payments are enabled", async () => {
      const result = renderComponent({
        paymentsDisabled: false,
        paymentsDisabledMessages: [
          {
            billTypeVersionLanguageId: 1,
            language: "en",
            message: "Test message",
          },
        ],
      });
      await waitForVegaReady(result, 1000);

      expect(screen.queryByShadowText("Disabled Message")).toBeNull();
    });

    it("shows disabled messages section when payments are disabled", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [
          {
            billTypeVersionLanguageId: 1,
            language: "en",
            message: "Payment temporarily disabled",
          },
        ],
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByShadowText("Disabled Message")).toBeDefined();
      expect(
        screen.getByShadowText(
          "Add a message to display when the bill type is disabled for payment."
        )
      ).toBeDefined();
    });

    it("shows no disabled message available when payments disabled but no messages", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [],
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("warning-exclamation")).toBeInTheDocument();
      expect(
        screen.getByShadowText("No disabled message available.")
      ).toBeDefined();
      expect(
        screen.getByShadowText(
          "No language variants have been configured for this bill type."
        )
      ).toBeDefined();
    });
  });

  describe("Language Messages Rendering", () => {
    it("renders single language message correctly", async () => {
      const messages: IBillTypePaymentsDisabledMessage[] = [
        {
          billTypeVersionLanguageId: 1,
          language: "en",
          message: "Service temporarily unavailable",
        },
      ];

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: messages,
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByShadowText("Message - en")).toBeDefined();

      const textarea = result.container.querySelector(
        'vega-textarea[id="message-en"]'
      );
      expect(textarea).toBeInTheDocument();
      expect(textarea).toHaveAttribute("data-vega-form", "message");
      expect(textarea).toHaveAttribute(
        "placeholder",
        "Enter your message here"
      );
    });

    it("renders multiple language messages correctly", async () => {
      const messages: IBillTypePaymentsDisabledMessage[] = [
        {
          billTypeVersionLanguageId: 1,
          language: "en",
          message: "Service temporarily unavailable",
        },
        {
          billTypeVersionLanguageId: 2,
          language: "es",
          message: "Servicio temporalmente no disponible",
        },
        {
          billTypeVersionLanguageId: 3,
          language: "fr",
          message: "Service temporairement indisponible",
        },
      ];

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: messages,
      });
      await waitForVegaReady(result, 1000);

      // Check all language headers
      expect(screen.getByShadowText("Message - en")).toBeDefined();
      expect(screen.getByShadowText("Message - es")).toBeDefined();
      expect(screen.getByShadowText("Message - fr")).toBeDefined();

      // Check all textareas exist
      const enTextarea = result.container.querySelector(
        'vega-textarea[id="message-en"]'
      );
      expect(enTextarea).toBeInTheDocument();

      const esTextarea = result.container.querySelector(
        'vega-textarea[id="message-es"]'
      );
      expect(esTextarea).toBeInTheDocument();

      const frTextarea = result.container.querySelector(
        'vega-textarea[id="message-fr"]'
      );
      expect(frTextarea).toBeInTheDocument();
    });

    it("handles empty message values", async () => {
      const messages: IBillTypePaymentsDisabledMessage[] = [
        {
          billTypeVersionLanguageId: 1,
          language: "en",
          message: "",
        },
        {
          billTypeVersionLanguageId: 2,
          language: "es",
          message: "",
        },
        {
          billTypeVersionLanguageId: 3,
          language: "fr",
          message: "",
        },
      ];

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: messages,
      });
      await waitForVegaReady(result, 1000);

      const enTextarea = result.container.querySelector(
        'vega-textarea[id="message-en"]'
      );
      expect(enTextarea).toBeInTheDocument();

      const esTextarea = result.container.querySelector(
        'vega-textarea[id="message-es"]'
      );
      expect(esTextarea).toBeInTheDocument();

      const frTextarea = result.container.querySelector(
        'vega-textarea[id="message-fr"]'
      );
      expect(frTextarea).toBeInTheDocument();
    });

    it("handles messages with special characters", async () => {
      const messages: IBillTypePaymentsDisabledMessage[] = [
        {
          billTypeVersionLanguageId: 1,
          language: "en",
          message:
            "Service unavailable! Please try again later... (Code: #123)",
        },
      ];

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: messages,
      });
      await waitForVegaReady(result, 1000);

      const textarea = result.container.querySelector(
        'vega-textarea[id="message-en"]'
      );
      expect(textarea).toBeInTheDocument();
      expect(screen.getByShadowText("Message - en")).toBeDefined();
    });

    it("handles very long messages", async () => {
      const longMessage = "A".repeat(100);
      const messages: IBillTypePaymentsDisabledMessage[] = [
        {
          billTypeVersionLanguageId: 1,
          language: "en",
          message: longMessage,
        },
      ];

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: messages,
      });
      await waitForVegaReady(result, 1000);

      const textarea = result.container.querySelector(
        'vega-textarea[id="message-en"]'
      );
      expect(textarea).toBeInTheDocument();
      expect(screen.getByShadowText("Message - en")).toBeDefined();
    });
  });

  describe("Form Structure", () => {
    it("renders main form with correct data-vega-form attribute", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 1000);

      const mainForm = result.container.querySelector(
        'vega-form[data-vega-form="paymentsDisabledForm"]'
      );
      expect(mainForm).toBeInTheDocument();
    });

    it("renders language messages form when messages exist", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [
          {
            billTypeVersionLanguageId: 1,
            language: "en",
            message: "Test message",
          },
        ],
      });
      await waitForVegaReady(result, 1000);

      const languageForm = result.container.querySelector(
        'vega-form[data-vega-form="languageMessages"]'
      );
      expect(languageForm).toBeInTheDocument();
    });

    it("renders individual language forms for each message", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [
          {
            billTypeVersionLanguageId: 1,
            language: "en",
            message: "English message",
          },
          {
            billTypeVersionLanguageId: 2,
            language: "es",
            message: "Spanish message",
          },
        ],
      });
      await waitForVegaReady(result, 1000);

      const enForm = result.container.querySelector(
        'vega-form[data-vega-form="en"]'
      );
      expect(enForm).toBeInTheDocument();

      const esForm = result.container.querySelector(
        'vega-form[data-vega-form="es"]'
      );
      expect(esForm).toBeInTheDocument();
    });
  });

  describe("Save Button", () => {
    it("renders save button with correct properties", async () => {
      const result = renderComponent();
      await waitForVegaReady(result, 1000);

      const saveButton = result.container.querySelector(
        'vega-button[type="submit"][variant="primary"]'
      );
      expect(saveButton).toBeInTheDocument();
      expect(saveButton).toHaveAttribute("label", "Save Changes");
    });
  });

  describe("Modal Integration", () => {
    it("passes correct props to BillTypeSaveModal", async () => {
      const result = renderComponent({
        billTypeName: "Water Bill",
        paymentsDisabled: true,
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("modal-open")).toHaveTextContent("false");
      expect(screen.getByTestId("modal-bill-type-name")).toHaveTextContent(
        "Water Bill"
      );
      // Note: The modal receives !paymentsEnabled, and paymentsEnabled is set to !paymentsDisabled
      // So when paymentsDisabled=true, paymentsEnabled=false, and modal gets !false=true
      expect(screen.getByTestId("modal-payments-disabled")).toHaveTextContent(
        "true"
      );
      expect(screen.getByTestId("modal-error-text")).toHaveTextContent(
        "Unknown Error Occured"
      );
      expect(screen.getByTestId("modal-progress-state")).toHaveTextContent("0"); // ProgressState.NotStarted
    });
  });

  describe("Edge Cases", () => {
    it("handles zero billTypeId", async () => {
      const result = renderComponent({
        billTypeId: 0,
      });
      await waitForVegaReady(result, 1000);

      // Component should render without errors
      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Edit Bill Type 'Test Bill Type'"
      );
    });

    it("handles empty bill type name", async () => {
      const result = renderComponent({
        billTypeName: "",
      });
      await waitForVegaReady(result, 1000);

      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Edit Bill Type ''"
      );
    });

    it("handles large number of disabled messages", async () => {
      const manyMessages = Array.from({ length: 50 }, (_, i) => ({
        billTypeVersionLanguageId: i + 1,
        language: `lang-${i}`,
        message: `Message ${i}`,
      }));

      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: manyMessages,
      });
      await waitForVegaReady(result, 1000);

      // Should render all messages without errors
      expect(screen.getByShadowText("Message - lang-0")).toBeDefined();
      expect(screen.getByShadowText("Message - lang-25")).toBeDefined();
      expect(screen.getByShadowText("Message - lang-49")).toBeDefined();
    });

    it("renders correctly without NextIntlClientProvider wrapper", async () => {
      const result = render(<BillTypeEditContent {...defaultProps} />);
      await waitForVegaReady(result, 1000);

      // Component should still render basic elements
      expect(
        screen.getByTestId("page-header-with-back-button")
      ).toBeInTheDocument();
      expect(screen.getByTestId("bill-type-save-modal")).toBeInTheDocument();
    });

    it("handles negative billTypeId", async () => {
      const result = renderComponent({
        billTypeId: -1,
      });
      await waitForVegaReady(result, 1000);

      // Component should render without errors
      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Edit Bill Type 'Test Bill Type'"
      );
    });

    it("handles extremely large billTypeId", async () => {
      const result = renderComponent({
        billTypeId: Number.MAX_SAFE_INTEGER,
      });
      await waitForVegaReady(result, 1000);

      // Component should render without errors
      expect(screen.getByTestId("header-primary")).toHaveTextContent(
        "Edit Bill Type 'Test Bill Type'"
      );
    });
  });

  describe("Component Integration", () => {
    it("renders all main sections when payments are enabled", async () => {
      const result = renderComponent({
        paymentsDisabled: false,
      });
      await waitForVegaReady(result, 1000);

      // Should have header, toggle section, and save button
      expect(
        screen.getByTestId("page-header-with-back-button")
      ).toBeInTheDocument();
      expect(screen.getByShadowText("Accept Payments")).toBeDefined();
      expect(
        result.container.querySelector('vega-button[type="submit"]')
      ).toBeInTheDocument();

      // Should NOT have disabled messages section
      expect(screen.queryByShadowText("Disabled Message")).toBeNull();
    });

    it("renders all main sections when payments are disabled with messages", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [
          {
            billTypeVersionLanguageId: 1,
            language: "en",
            message: "Test message",
          },
        ],
      });
      await waitForVegaReady(result, 1000);

      // Should have header, toggle section, disabled messages section, and save button
      expect(
        screen.getByTestId("page-header-with-back-button")
      ).toBeInTheDocument();
      expect(screen.getByShadowText("Accept Payments")).toBeDefined();
      expect(screen.getByShadowText("Disabled Message")).toBeDefined();
      expect(screen.getByShadowText("Message - en")).toBeDefined();
      expect(
        result.container.querySelector('vega-button[type="submit"]')
      ).toBeInTheDocument();
    });

    it("renders all main sections when payments are disabled without messages", async () => {
      const result = renderComponent({
        paymentsDisabled: true,
        paymentsDisabledMessages: [],
      });
      await waitForVegaReady(result, 1000);

      // Should have header, toggle section, disabled messages section with warning, and save button
      expect(
        screen.getByTestId("page-header-with-back-button")
      ).toBeInTheDocument();
      expect(screen.getByShadowText("Accept Payments")).toBeDefined();
      expect(screen.getByShadowText("Disabled Message")).toBeDefined();
      expect(screen.getByTestId("warning-exclamation")).toBeInTheDocument();
      expect(
        screen.getByShadowText("No disabled message available.")
      ).toBeDefined();
      expect(
        result.container.querySelector('vega-button[type="submit"]')
      ).toBeInTheDocument();
    });
  });
});
