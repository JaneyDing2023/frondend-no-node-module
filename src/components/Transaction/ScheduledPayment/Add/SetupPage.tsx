"use client";

import {
  insertCustomerAccountFromAchToken,
  insertCustomerAccountFromCreditToken,
} from "@/app/api/CustomerAccountActions";
import { insertCustomer } from "@/app/api/CustomerActions";
import {
  createDateEndingRecurringPayment,
  createFixedRecurringPayment,
  createOpenEndedRecurringPayment,
  createPaymentPlan,
} from "@/app/api/ScheduledPaymentActions";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useRouter } from "@/i18n/navigation";
import { FileProvider } from "@/providers/FileProvider";
import {
  IMerchantPaymentConfiguration,
  IMerchantPaymentPlanConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { ProgressState } from "@/types/enums/ProgressState";
import { ICustomer } from "@/types/ICustomer";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { VegaProgressTracker } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use, useState } from "react";
import { v4 } from "uuid";
import BillInformationForm from "./BillInformationForm";
import PaymentMethodForm from "./PaymentMethodForm";
import PaymentStructureForm from "./PaymentStructureForm";
import PayorInformationForm from "./PayorInformationForm";
import ScheduledPaymentProcessingModal from "./ScheduledPaymentProcessingModal";
import {
  ICustomerAccountTracked,
  IScheduledPayment,
  IScheduledPaymentBill,
  IScheduledPaymentInstance,
  IScheduledPaymentStructure,
} from "./SetupPage.types";
import ViewScheduleForm from "./ViewScheduleForm";

const createScheduledPaymentFactory = (
  planType: PaymentPlanType,
  planEnding: string
) => {
  if (planType == PaymentPlanType.PaymentPlan) {
    return createPaymentPlan;
  }

  switch (planEnding) {
    case "numberOfPayments":
      return createFixedRecurringPayment;
    case "dateEnding":
      return createDateEndingRecurringPayment;
    case "open":
      return createOpenEndedRecurringPayment;
    default:
      return createPaymentPlan;
  }
};

const createCustomerAccountTokenFactory = (
  merchant: string,
  account: ICustomerAccountTracked,
  customer: ICustomer
) => {
  if (account.paymentMethod === PaymentMethod.ACH) {
    return insertCustomerAccountFromAchToken(merchant, customer.customerId, {
      isDefault: false,
      token: account.token,
    });
  } else {
    const [month, year] = account.expirationDate.split("/");

    return insertCustomerAccountFromCreditToken(merchant, customer.customerId, {
      accountNumber: account.accountNumber,
      expirationMonth: Number(month),
      expirationYear: Number(year),
      isDefault: false,
      token: account.token,
    });
  }
};

const getDefaultScheduledPaymentType = (
  configs: MerchantConfigurationResult<IMerchantPaymentPlanConfiguration>
) => {
  if (!configs?.isSuccessful) return "";
  const { allowPaymentPlans, allowRecurringPayments } =
    configs.merchantConfigValues || {};
  if (allowPaymentPlans && !allowRecurringPayments)
    return PaymentPlanType.PaymentPlan;
  if (!allowPaymentPlans && allowRecurringPayments)
    return PaymentPlanType.RecurringPayment;
  return "";
};

const scheduledPaymentAddSteps = [
  "Payor Information",
  "Bill Information",
  "Payment Structure",
  "Payment Method",
  "View Schedule",
];

export default function SetupPage({
  merchant,
  merchantConfigurationRequest,
  paymentConfigurationRequest,
  userGroupRequest,
  createOnly,
}: {
  merchant: string;
  merchantConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantPaymentPlanConfiguration>
  >;
  paymentConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantPaymentConfiguration>
  >;
  userGroupRequest: Promise<UserGroupResponse>;
  createOnly: boolean;
}) {
  const merchantConfigurations = use(merchantConfigurationRequest);
  const paymentConfigurations = use(paymentConfigurationRequest);
  const userGroup = use(userGroupRequest);

  const [scheduledPayment, setScheduledPayment] =
    useObjectReducer<IScheduledPayment>({
      profileSelectionType: "existing",
      structure: {
        scheduledPaymentType: getDefaultScheduledPaymentType(
          merchantConfigurations
        ),
      },
    } as IScheduledPayment);
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(scheduledPaymentAddSteps);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [processingMessage, setProcessingMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [scheduledPaymentId, setScheduledPaymentId] = useState<number>(0);
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  const errorMessages = useConcatNonEmptyString([
    merchantConfigurations.isSuccessful ? "" : merchantConfigurations.message,
    paymentConfigurations.isSuccessful ? "" : paymentConfigurations.message,
    userGroup.isSuccessful ? "" : userGroup.message,
  ]);

  const handlePayorInformationSubmit = (
    customer: ICustomer,
    profileType: string
  ) => {
    setScheduledPayment({
      type: "evolve",
      partial: {
        customer: customer,
        profileSelectionType: profileType,
      },
    });
    setStep(1);
  };

  const handleBillInformationSubmit = (bill: IScheduledPaymentBill) => {
    setScheduledPayment({
      type: "evolve",
      partial: {
        bill,
      },
    });
    setStep(2);
  };

  const handlePaymentStructureSubmit = (
    structure: IScheduledPaymentStructure
  ) => {
    setScheduledPayment({
      type: "evolve",
      partial: {
        structure: {
          scheduledPaymentType: structure.scheduledPaymentType,
          scheduleType: structure.scheduleType,
          amount: structure.amount,
          paymentAmount: structure.paymentAmount,
          finalPaymentAmount: structure.finalPaymentAmount,
          firstPaymentDate: structure.firstPaymentDate,
          secondPaymentDate: structure.secondPaymentDate,
          planEnding: structure.planEnding,
          endDate: structure.endDate,
          numberOfPayments: structure.numberOfPayments,
          authorizationType: structure.authorizationType,
          paymentFeeAmount: structure.paymentFeeAmount,
          finalPaymentFeeAmount: structure.finalPaymentFeeAmount,
          primaryAccount: structure.primaryAccount,
          secondaryAccount: structure.secondaryAccount,
        },
      },
    });
    setStep(3);
  };

  const handlePaymentMethodSubmit = (
    primaryAccount?: ICustomerAccountTracked,
    primaryAccountFee?: number,
    primaryAccountFinalFee?: number,
    secondaryAccount?: ICustomerAccountTracked,
    secondaryAccountFee?: number,
    secondaryAccountFinalFee?: number
  ) => {
    setScheduledPayment({
      type: "evolve",
      partial: {
        structure: {
          ...scheduledPayment.structure,
          primaryAccount: primaryAccount,
          paymentFeeAmount: primaryAccountFee,
          finalPaymentFeeAmount: primaryAccountFinalFee,
          secondaryAccount: secondaryAccount,
          secondaryAccountPaymentFee: secondaryAccountFee,
          secondaryAccountFinalPaymentFee: secondaryAccountFinalFee,
        },
      },
    });
    setStep(4);
  };

  const handlePaymentInstancesSubmit = async (
    instances: IScheduledPaymentInstance[],
    authorizationType: PaymentPlanAuthorizationType
  ) => {
    const scheduledPaymentData = {
      ...scheduledPayment,
      instances,
      structure: {
        ...scheduledPayment.structure,
        authorizationType,
      },
    };

    setAllComplete();
    setProgressState(ProgressState.InProgress);
    setShowProcessingModal(true);
    setScheduledPayment({
      type: "reset",
      partial: scheduledPaymentData,
    });
    setProcessingMessage("Starting...");

    //New customer, create profile.
    if (scheduledPaymentData.customer.customerId == null) {
      setProcessingMessage("Creating customer profile...");
      const result = await insertCustomer(
        { ...scheduledPaymentData.customer, merchantCustomerId: v4() },
        merchant
      );

      if (result.isSuccessful && result.customerId) {
        scheduledPaymentData.customer.customerId = result.customerId;

        setScheduledPayment({
          type: "reset",
          partial: scheduledPaymentData,
        });
      } else {
        setError(
          result.message ?? "Failed to create customer. Please try again."
        );
        setProgressState(ProgressState.Failed);
        return;
      }
    }

    //If primary account is new, need to link to the customer.
    if (scheduledPaymentData.structure.primaryAccount?.isNew) {
      setProcessingMessage("Linking primary payment method to customer...");
      const tokenResult = await createCustomerAccountTokenFactory(
        merchant,
        scheduledPaymentData.structure.primaryAccount,
        scheduledPaymentData.customer
      );

      if (!tokenResult.isSuccessful) {
        setError(
          "Failed to link newly created account to customer. Please try again."
        );
        setProgressState(ProgressState.Failed);
        return;
      } else {
        scheduledPaymentData.structure.primaryAccount.isNew = false;

        setScheduledPayment({
          type: "reset",
          partial: scheduledPaymentData,
        });
      }
    }

    //If secondary account is new, need to link to the customer.
    if (scheduledPaymentData.structure.secondaryAccount?.isNew) {
      setProcessingMessage("Linking secondary payment method to customer...");
      const tokenResult = await createCustomerAccountTokenFactory(
        merchant,
        scheduledPaymentData.structure.secondaryAccount,
        scheduledPaymentData.customer
      );

      if (!tokenResult.isSuccessful) {
        setError(
          "Failed to link newly created payment method to customer. Please try again."
        );
        setProgressState(ProgressState.Failed);
        return;
      } else {
        scheduledPaymentData.structure.secondaryAccount.isNew = false;

        setScheduledPayment({
          type: "reset",
          partial: scheduledPaymentData,
        });
      }
    }

    setProcessingMessage("Saving scheduled payment...");
    //Save the scheduled payment
    const result = await createScheduledPaymentFactory(
      scheduledPaymentData.structure.scheduledPaymentType,
      scheduledPaymentData.structure.planEnding
    )(merchant, scheduledPaymentData);

    if (!result.isSuccessful) {
      setError(
        result.message ??
          "Failed to create the scheduled payment. Please try again."
      );
      setProgressState(ProgressState.Failed);
    } else {
      setScheduledPaymentId(result.scheduledPaymentId);
      setProgressState(ProgressState.Succeeded);
    }
  };

  return merchantConfigurations.isSuccessful &&
    userGroup.isSuccessful &&
    paymentConfigurations.isSuccessful ? (
    <ContentPage
      header="Scheduled Payment Setup"
      subHeader="Add a scheduled payment to the system."
      onBackClick={() =>
        push(
          `/${params.merchant}/transactions/scheduledpayments?${basePageSearchParams.toString()}`
        )
      }
      buttonToolTip="Return to Scheduled Payments Search page."
    >
      <VegaProgressTracker
        canClickStep={false}
        direction="horizontal"
        current={step}
        completedSteps={completedSteps}
        steps={scheduledPaymentAddSteps}
      />
      {step === 0 ? (
        <PayorInformationForm
          defaultProfileType={
            scheduledPayment.profileSelectionType ?? "existing"
          }
          defaultCustomer={scheduledPayment.customer}
          onSubmit={handlePayorInformationSubmit}
        />
      ) : null}
      {step === 1 ? (
        <BillInformationForm
          defaultBill={scheduledPayment.bill}
          setStep={setStep}
          onSubmit={handleBillInformationSubmit}
        />
      ) : null}
      {step === 2 ? (
        <PaymentStructureForm
          defaultStructure={scheduledPayment.structure}
          merchantConfigurations={merchantConfigurations.merchantConfigValues}
          userGroup={userGroup.group}
          setStep={setStep}
          onSubmit={handlePaymentStructureSubmit}
        />
      ) : null}
      {step === 3 ? (
        <PaymentMethodForm
          paymentConfigurations={paymentConfigurations.merchantConfigValues}
          paymentPlanConfigurations={
            merchantConfigurations.merchantConfigValues
          }
          scheduledPayment={scheduledPayment}
          setStep={setStep}
          onSubmit={handlePaymentMethodSubmit}
        />
      ) : null}
      {step === 4 ? (
        <ViewScheduleForm
          structure={scheduledPayment.structure}
          setStep={setStep}
          onSubmit={handlePaymentInstancesSubmit}
        />
      ) : null}
      <FileProvider>
        <ScheduledPaymentProcessingModal
          open={showProcessingModal}
          errorText={error}
          progressState={progressState}
          processingMessage={processingMessage}
          scheduledPaymentId={scheduledPaymentId}
          showPrintContractButton={
            scheduledPayment.structure.authorizationType ===
            PaymentPlanAuthorizationType.Print
          }
          close={() => setShowProcessingModal(false)}
          customerName={`${scheduledPayment?.customer?.firstName} ${scheduledPayment?.customer?.lastName}`}
          scheduledPaymentType={
            scheduledPayment?.structure?.scheduledPaymentType
          }
          recurringPaymentDisplayName={
            userGroup?.group?.recurringPaymentDisplayName
          }
          createOnly={createOnly}
          onTryAgain={() =>
            handlePaymentInstancesSubmit(
              scheduledPayment.instances,
              scheduledPayment.structure.authorizationType
            )
          }
        />
      </FileProvider>
    </ContentPage>
  ) : (
    <ErrorCard message={errorMessages} />
  );
}
