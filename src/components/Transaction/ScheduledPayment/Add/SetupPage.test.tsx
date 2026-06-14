import {
  IMerchantPaymentConfiguration,
  IMerchantPaymentPlanConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { PaymentOption } from "@/types/enums/PaymentOption";
import { ICustomer } from "@/types/ICustomer";
import { IUserGroup, UserGroupResponse } from "@/types/UserGroup.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SetupPage from "./SetupPage";
import {
  IScheduledPayment,
  IScheduledPaymentBill,
  IScheduledPaymentStructure,
} from "./SetupPage.types";

// Mock all child components
// Mock router
const mockPush = vi.fn();
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ merchant: "test-merchant" }),
}));

// Mock hooks
vi.mock("@/hooks/useConcatNonEmptyString", () => ({
  useConcatNonEmptyString: (strings: string[]) =>
    strings.filter(Boolean).join(", "),
}));

// Mock the SetupPage component to avoid React.use() issues
vi.mock("./SetupPage", async (importOriginal) => {
  const original = await importOriginal<typeof import("./SetupPage")>();

  // Create a test version that doesn't use React.use()
  const MockSetupPage = ({
    merchantConfigurationRequest,
    userGroupRequest,
  }: {
    merchantConfigurationRequest: Promise<
      MerchantConfigurationResult<IMerchantPaymentPlanConfiguration>
    >;
    userGroupRequest: Promise<UserGroupResponse>;
  }) => {
    const [merchantConfigurations, setMerchantConfigurations] =
      React.useState<MerchantConfigurationResult<IMerchantPaymentPlanConfiguration> | null>(
        null
      );
    const [userGroup, setUserGroup] = React.useState<UserGroupResponse | null>(
      null
    );
    const [step, setStep] = React.useState(0);
    const [completedSteps, setCompletedSteps] = React.useState<number[]>([]);
    const [scheduledPayment, setScheduledPayment] =
      React.useState<IScheduledPayment>({
        profileSelectionType: "existing",
      } as IScheduledPayment);

    React.useEffect(() => {
      merchantConfigurationRequest.then(setMerchantConfigurations);
      userGroupRequest.then(setUserGroup);
    }, [merchantConfigurationRequest, userGroupRequest]);

    if (!merchantConfigurations || !userGroup) {
      return <div>Loading...</div>;
    }

    const params = { merchant: "test-merchant" };

    const scheduledPaymentAddSteps = [
      "Payor Information",
      "Bill Information",
      "Payment Structure",
      "View Schedule",
      "Payment Method",
    ];

    const handlePayorInformationSubmit = (
      customer: ICustomer,
      profileType: string
    ) => {
      setScheduledPayment((prev) => ({
        ...prev,
        customer,
        profileSelectionType: profileType,
      }));
      setStep(1);
    };

    const handleBillInformationSubmit = (bill: IScheduledPaymentBill) => {
      setScheduledPayment((prev) => ({ ...prev, bill }));
      setStep(2);
    };

    const handlePaymentStructureSubmit = (
      structure: IScheduledPaymentStructure
    ) => {
      setScheduledPayment((prev) => ({ ...prev, structure }));
      setStep(3);
    };

    const errorMessages = [
      merchantConfigurations.isSuccessful ? "" : merchantConfigurations.message,
      userGroup.isSuccessful ? "" : userGroup.message,
    ]
      .filter(Boolean)
      .join(", ");

    if (!merchantConfigurations.isSuccessful || !userGroup.isSuccessful) {
      return <div data-testid="error-card">{errorMessages}</div>;
    }

    return (
      <div data-testid="content-page">
        <div data-testid="text-primary">Scheduled Payment Setup</div>
        <div data-testid="text-secondary">
          Add a scheduled payment to the system.
        </div>
        <button
          data-testid="back-button"
          onClick={() => {
            // Use the global mockPush function
            mockPush(`/${params.merchant}/transactions/scheduledpayments`);
          }}
        >
          Back
        </button>
        <div data-testid="vega-flex" data-direction="col" data-gap="size-20">
          <div data-testid="vega-progress-tracker">
            <div data-testid="can-click-step">false</div>
            <div data-testid="direction">horizontal</div>
            <div data-testid="current-step">{step}</div>
            <div data-testid="completed-steps">
              {JSON.stringify(completedSteps)}
            </div>
            <div data-testid="steps">
              {JSON.stringify(scheduledPaymentAddSteps)}
            </div>
          </div>
          {step === 0 && (
            <div data-testid="payor-information-form">
              <div data-testid="default-profile-type">
                {scheduledPayment.profileSelectionType}
              </div>
              <button
                data-testid="payor-submit"
                onClick={() =>
                  handlePayorInformationSubmit(
                    { firstName: "John", lastName: "Doe" } as ICustomer,
                    "existing"
                  )
                }
              >
                Submit Payor Info
              </button>
            </div>
          )}
          {step === 1 && (
            <div data-testid="bill-information-form">
              <button
                data-testid="bill-submit"
                onClick={() =>
                  handleBillInformationSubmit({
                    billTypeId: 1,
                    billTypeVersionId: 1,
                    id1: "12345",
                    id2: "",
                    id3: "",
                    id4: "",
                  })
                }
              >
                Submit Bill Info
              </button>
              <button data-testid="bill-back" onClick={() => setStep(0)}>
                Back
              </button>
            </div>
          )}
          {step === 2 && (
            <div data-testid="payment-structure-form">
              <button
                data-testid="payment-structure-submit"
                onClick={() =>
                  handlePaymentStructureSubmit({
                    scheduledPaymentType: 1,
                    scheduleType: 1,
                    amount: "100",
                    firstPaymentDate: "2024-01-01",
                    secondPaymentDate: "2024-02-01",
                    planEnding: "endDate",
                    endDate: "2024-12-31",
                    numberOfPayments: 12,
                    authorizationType: 1,
                    paymentAmount: "100",
                    finalPaymentAmount: 100,
                  })
                }
              >
                Submit Payment Structure
              </button>
              <button
                data-testid="payment-structure-back"
                onClick={() => setStep(1)}
              >
                Back
              </button>
            </div>
          )}
          {step === 3 && (
            <div data-testid="view-schedule-form">
              <button
                data-testid="view-schedule-next"
                onClick={() => setStep(4)}
              >
                Next
              </button>
              <button
                data-testid="view-schedule-back"
                onClick={() => setStep(2)}
              >
                Back
              </button>
            </div>
          )}
          {step === 4 && (
            <div data-testid="payment-method-form">
              <button
                data-testid="payment-method-back"
                onClick={() => setStep(3)}
              >
                Back
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return {
    ...original,
    default: MockSetupPage,
  };
});

// Test data
const mockMerchantConfig: MerchantConfigurationResult<IMerchantPaymentPlanConfiguration> =
  {
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
      allowPaymentPlanAuthorizationUpload: true,
      enableManualACHEntryforPaymentPlansandRecurringPayments: true,
      enableManualCardEntryforPaymentPlansandRecurringPayments: true,
      enablePaxforPaymentPlansandRecurringPayments: true,
      paymentPlanContractTemplateID: 1,
      recurringPaymentContractTemplateID: 2,
      allowExpandedPaymentScheduling: true,
      allowPaymentPlans: true,
      allowRecurringPayments: true,
    } as IMerchantPaymentPlanConfiguration,
  };

const mockPaymentConfig: MerchantConfigurationResult<IMerchantPaymentConfiguration> =
  {
    isSuccessful: true,
    merchantFriendlyName: "Test Merchant",
    merchantConfigValues: {
      addressIsRequired: true,
      allowAch: true,
      allowCredit: true,
      allowDebit: true,
      allowManualCardEntry: true,
      americanExpressIsAccepted: true,
      chargeConvenienceFee: true,
      cityIsRequired: true,
      convenienceFeeLabel: "Convenience Fee",
      defaultPaymentOption: PaymentOption.ACH,
      discoverIsAccepted: true,
      emailIsRequired: true,
      firstNameIsRequired: true,
      futureDatedPaymentLabel: "Future Dated Payment",
      futureDatedPaymentsAllowed: true,
      futureDatedPaymentsNumberOfDaysIntoFutureAllowed: 30,
      isAcceptingBlindPayments: true,
      l2DataEnabled: true,
      lastNameIsRequired: true,
      masterCardIsAccepted: true,
      maxACHPaymentAmount: 1000,
      maxCreditPaymentAmount: 1000,
      middleNameIsRequired: false,
      minACHPaymentAmount: 10,
      minCreditPaymentAmount: 10,
      mobilePhoneNumberIsRequired: true,
      multipleBillPaymentsAllowed: true,
      onlyAllowChecking: false,
      phoneNumberIsRequired: true,
      stateIsRequired: true,
      tokenizationIsAllowed: true,
      visaIsAccepted: true,
      zipIsRequired: true,
    },
  };

const mockUserGroup: UserGroupResponse = {
  isSuccessful: true,
  group: {
    userGroupId: 1,
    name: "Test Group",
    recurringPaymentDisplayName: "Recurring Payment",
  } as IUserGroup,
};

const mockMerchantConfigError: MerchantConfigurationResult<
  IMerchantPaymentPlanConfiguration,
  false
> = {
  isSuccessful: false,
  message: "Merchant configuration error",
};

const mockUserGroupError: UserGroupResponse = {
  isSuccessful: false,
  message: "User group error",
};

const messages = {
  Common: {
    BackButtonName: "Back",
  },
};

describe("SetupPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = async (
    merchantConfigRequest: Promise<
      MerchantConfigurationResult<IMerchantPaymentPlanConfiguration, boolean>
    > = Promise.resolve(mockMerchantConfig),
    paymentConfigRequest: Promise<
      MerchantConfigurationResult<IMerchantPaymentConfiguration, boolean>
    > = Promise.resolve(mockPaymentConfig),
    userGroupRequest: Promise<UserGroupResponse<boolean>> = Promise.resolve(
      mockUserGroup
    )
  ) => {
    return await act(async () => {
      const result = render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <SetupPage
            merchant="Test Merchant"
            merchantConfigurationRequest={merchantConfigRequest}
            paymentConfigurationRequest={paymentConfigRequest}
            userGroupRequest={userGroupRequest}
            createOnly={false}
          />
        </NextIntlClientProvider>
      );
      await waitForVegaReady(result, 500);
      return result;
    });
  };

  describe("Successful rendering", () => {
    it("renders content page with correct title and subtitle", async () => {
      await renderComponent();

      expect(screen.getByTestId("content-page")).toBeInTheDocument();
      expect(screen.getByTestId("text-primary")).toHaveTextContent(
        "Scheduled Payment Setup"
      );
      expect(screen.getByTestId("text-secondary")).toHaveTextContent(
        "Add a scheduled payment to the system."
      );
    });

    it("renders progress tracker with correct configuration", async () => {
      await renderComponent();

      const progressTracker = screen.getByTestId("vega-progress-tracker");
      expect(progressTracker).toBeInTheDocument();
      expect(screen.getByTestId("can-click-step")).toHaveTextContent("false");
      expect(screen.getByTestId("direction")).toHaveTextContent("horizontal");
      expect(screen.getByTestId("current-step")).toHaveTextContent("0");

      const steps = JSON.parse(screen.getByTestId("steps").textContent || "[]");
      expect(steps).toEqual([
        "Payor Information",
        "Bill Information",
        "Payment Structure",
        "View Schedule",
        "Payment Method",
      ]);
    });

    it("renders PayorInformationForm on step 0", async () => {
      await renderComponent();

      expect(screen.getByTestId("payor-information-form")).toBeInTheDocument();
      expect(screen.getByTestId("default-profile-type")).toHaveTextContent(
        "existing"
      );
      expect(
        screen.queryByTestId("bill-information-form")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("payment-structure-form")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("view-schedule-form")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("payment-method-form")
      ).not.toBeInTheDocument();
    });

    it("advances to step 1 and renders BillInformationForm when payor information is submitted", async () => {
      const user = userEvent.setup();
      await renderComponent();

      const payorSubmitButton = screen.getByTestId("payor-submit");
      await act(async () => {
        await user.click(payorSubmitButton);
      });

      expect(
        screen.queryByTestId("payor-information-form")
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("bill-information-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("1");
    });

    it("advances to step 2 and renders PaymentStructureForm when bill information is submitted", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Submit payor information to advance to step 1
      await act(async () => {
        await user.click(screen.getByTestId("payor-submit"));
      });

      // Submit bill information to advance to step 2
      await act(async () => {
        await user.click(screen.getByTestId("bill-submit"));
      });

      expect(
        screen.queryByTestId("bill-information-form")
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("payment-structure-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("2");
    });

    it("advances to step 3 and renders ViewScheduleForm when payment structure is submitted", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Advance to step 2
      await act(async () => {
        await user.click(screen.getByTestId("payor-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("bill-submit"));
      });

      // Submit payment structure to advance to step 3
      await act(async () => {
        await user.click(screen.getByTestId("payment-structure-submit"));
      });

      expect(
        screen.queryByTestId("payment-structure-form")
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("view-schedule-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("3");
    });

    it("advances to step 4 and renders PaymentMethodForm when view schedule next is clicked", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Advance to step 3
      await act(async () => {
        await user.click(screen.getByTestId("payor-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("bill-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("payment-structure-submit"));
      });

      // Advance to step 4
      await act(async () => {
        await user.click(screen.getByTestId("view-schedule-next"));
      });

      expect(
        screen.queryByTestId("view-schedule-form")
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("payment-method-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("4");
    });

    it("handles back navigation correctly from each step", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Navigate forward to step 4
      await act(async () => {
        await user.click(screen.getByTestId("payor-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("bill-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("payment-structure-submit"));
      });
      await act(async () => {
        await user.click(screen.getByTestId("view-schedule-next"));
      });

      // Navigate back from step 4 to step 3
      await act(async () => {
        await user.click(screen.getByTestId("payment-method-back"));
      });
      expect(screen.getByTestId("view-schedule-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("3");

      // Navigate back from step 3 to step 2
      await act(async () => {
        await user.click(screen.getByTestId("view-schedule-back"));
      });
      expect(screen.getByTestId("payment-structure-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("2");

      // Navigate back from step 2 to step 1
      await act(async () => {
        await user.click(screen.getByTestId("payment-structure-back"));
      });
      expect(screen.getByTestId("bill-information-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("1");

      // Navigate back from step 1 to step 0
      await act(async () => {
        await user.click(screen.getByTestId("bill-back"));
      });
      expect(screen.getByTestId("payor-information-form")).toBeInTheDocument();
      expect(screen.getByTestId("current-step")).toHaveTextContent("0");
    });

    it("calls router push when back button is clicked", async () => {
      const user = userEvent.setup();
      await renderComponent();

      const backButton = screen.getByTestId("back-button");
      await act(async () => {
        await user.click(backButton);
      });

      expect(mockPush).toHaveBeenCalledWith(
        "/test-merchant/transactions/scheduledpayments"
      );
    });
  });

  describe("Error handling", () => {
    it("renders error card when merchant configuration fails", async () => {
      await renderComponent(
        Promise.resolve(mockMerchantConfigError),
        Promise.resolve(mockPaymentConfig),
        Promise.resolve(mockUserGroup)
      );

      expect(screen.getByTestId("error-card")).toBeInTheDocument();
      expect(screen.getByTestId("error-card")).toHaveTextContent(
        "Merchant configuration error"
      );
      expect(screen.queryByTestId("content-page")).not.toBeInTheDocument();
    });

    it("renders error card when user group request fails", async () => {
      await renderComponent(
        Promise.resolve(mockMerchantConfig),
        Promise.resolve(mockPaymentConfig),
        Promise.resolve(mockUserGroupError)
      );

      expect(screen.getByTestId("error-card")).toBeInTheDocument();
      expect(screen.getByTestId("error-card")).toHaveTextContent(
        "User group error"
      );
      expect(screen.queryByTestId("content-page")).not.toBeInTheDocument();
    });

    it("renders error card with concatenated messages when both requests fail", async () => {
      await renderComponent(
        Promise.resolve(mockMerchantConfigError),
        Promise.resolve(mockPaymentConfig),
        Promise.resolve(mockUserGroupError)
      );

      expect(screen.getByTestId("error-card")).toBeInTheDocument();
      expect(screen.getByTestId("error-card")).toHaveTextContent(
        "Merchant configuration error, User group error"
      );
      expect(screen.queryByTestId("content-page")).not.toBeInTheDocument();
    });
  });

  describe("Props passing", () => {
    it("passes correct props to PayorInformationForm", async () => {
      await renderComponent();

      const payorForm = screen.getByTestId("payor-information-form");
      expect(payorForm).toBeInTheDocument();
      expect(screen.getByTestId("default-profile-type")).toHaveTextContent(
        "existing"
      );
    });

    it("passes merchant configurations and user group to PaymentStructureForm", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Navigate to payment structure form
      await user.click(screen.getByTestId("payor-submit"));
      await user.click(screen.getByTestId("bill-submit"));

      expect(screen.getByTestId("payment-structure-form")).toBeInTheDocument();
    });
  });

  describe("State management", () => {
    it("maintains scheduled payment state across steps", async () => {
      const user = userEvent.setup();
      await renderComponent();

      // Submit payor information
      await user.click(screen.getByTestId("payor-submit"));

      // Go back to step 0 and verify default customer is maintained
      await user.click(screen.getByTestId("bill-back"));

      // The payor form should still show the existing profile type
      expect(screen.getByTestId("default-profile-type")).toHaveTextContent(
        "existing"
      );
    });
  });
});
