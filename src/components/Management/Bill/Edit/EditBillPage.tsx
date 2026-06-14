"use client";

import ContentPage from "@/components/Common/ContentPage/ContentPage";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useRouter } from "@/i18n/navigation";
import { GetMerchantBillResponse } from "@/types/BillResponse";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaProgressTracker } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import EditBillContent, { editBillSteps } from "./EditBillContent";

export default function EditBillPage({
  billRequest,
  configurationRequest,
}: {
  billRequest: Promise<GetMerchantBillResponse>;
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
  >;
}) {
  const billResponse = use(billRequest);
  const configurationResponse = use(configurationRequest);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(editBillSteps);
  const navigate = () => {
    push(`/${params.merchant}/management/bills/${params.id}/details`);
  };
  const errorMessage = useConcatNonEmptyString([
    billResponse.isSuccessful ? "" : billResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
  ]);

  return (
    <ContentPage
      header="Edit Bill"
      subHeader="Edit bill details or customer information."
      buttonToolTip="Cancel editing and return to bill details."
      onBackClick={navigate}
    >
      {billResponse.isSuccessful && configurationResponse.isSuccessful ? (
        <>
          <VegaProgressTracker
            canClickStep={false}
            direction="horizontal"
            current={step}
            completedSteps={completedSteps}
            steps={editBillSteps}
          />
          <EditBillContent
            defaultBill={billResponse.bill}
            merchantConfiguration={configurationResponse.merchantConfigValues}
            step={step}
            setStep={setStep}
            setAllComplete={setAllComplete}
          />
        </>
      ) : (
        <ErrorCard
          message={
            errorMessage ?? "There was an unknown error getting the bill data."
          }
          onClose={navigate}
        />
      )}
    </ContentPage>
  );
}
