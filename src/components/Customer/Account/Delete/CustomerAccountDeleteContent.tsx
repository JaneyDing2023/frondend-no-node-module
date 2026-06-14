"use client";

import { deleteCustomerAccount } from "@/app/api/CustomerAccountActions";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import PageHeader from "@/components/Common/PageHeader";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ProgressState } from "@/types/enums/ProgressState";
import { CustomerAccountRoute } from "@/types/routes/CustomerAccountRoute";
import { VegaFlex, VegaProgressTracker } from "@globalpayments/vega-react";
import { useParams, useSearchParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode, useMemo, useState } from "react";
import CustomerAccountDelete from "./CustomerAccountDelete";
import CustomerAccountDeleteError from "./CustomerAccountDeleteError";
import CustomerAccountDeleteProgress from "./CustomerAccountDeleteProgress";
import CustomerAccountDeleteSuccess from "./CustomerAccountDeleteSuccess";

const steps = ["Delete Payment Method", "Saving Changes"];

export default function CustomerAccountDeleteContent({
  headerSlotRender,
  onClose,
  onExit,
}: {
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onClose: VoidFunction;
  onExit: VoidFunction;
}) {
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const params = useParams<CustomerAccountRoute>();
  const searchParams = useSearchParams();
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [header, setHeader] = useState("Delete Payment Method");
  const [subHeader, setSubHeader] = useState(
    "Select to delete your payment or cancel."
  );

  const friendlyPaymentMethod = useMemo(
    () =>
      FriendlyPaymentMethod({
        paymentMethod:
          Number(searchParams.get("paymentMethod")) || PaymentMethod.Unassigned,
      }),
    [searchParams]
  );

  const [deleteTitle] = useState(
    `Are you sure you want to delete ${friendlyPaymentMethod} ending in ${searchParams.get(
      "accountLastFour"
    )}?`
  );

  const handleDelete = async () => {
    setProgressState(ProgressState.InProgress);
    setStep(1);
    setSubHeader("View the status of deleting your payment.");

    const result = await deleteCustomerAccount(
      params.merchant,
      params.id,
      decodeURIComponent(params.accountId) || ""
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setHeader(`${friendlyPaymentMethod} Deleted`);
      setSubHeader(
        'Click "Close" to return to the Customer\'s Payment Methods page, or click "Exit to Customer" to navigate to the Customer dashboard.'
      );
      setAllComplete();
    } else {
      setProgressState(ProgressState.Failed);
      setErrorMessage(result.message || "");
      setHeader(`Deleting ${friendlyPaymentMethod} Failed`);
      setSubHeader(
        'Click "Try Again" to try deleting your payment method again. To return to the previous step, click "Back". To stop deleting this payment method and return to the Customer\'s Payment Method\'s page, click "Cancel".'
      );
    }
  };

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader textPrimary={header} textSecondary={subHeader} />
          )
        : null}

      <VegaFlex direction="col" gap="size-12">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          completedSteps={completedSteps}
          steps={steps}
        />

        {step === 0 ? (
          <CustomerAccountDelete
            message={deleteTitle}
            onCancel={onClose}
            onDelete={handleDelete}
          />
        ) : null}

        {step === 1 && equals(progressState, ProgressState.InProgress) ? (
          <CustomerAccountDeleteProgress />
        ) : null}

        {step === 1 && equals(progressState, ProgressState.Succeeded) ? (
          <CustomerAccountDeleteSuccess
            onExitToCustomer={onExit}
            onClose={onClose}
          />
        ) : null}

        {step === 1 && equals(progressState, ProgressState.Failed) ? (
          <CustomerAccountDeleteError
            message={errorMessage}
            onBack={() => {
              setStep(0);
            }}
            onCancel={onClose}
            onTryAgain={() => {
              handleDelete();
            }}
          />
        ) : null}
      </VegaFlex>
    </>
  );
}
