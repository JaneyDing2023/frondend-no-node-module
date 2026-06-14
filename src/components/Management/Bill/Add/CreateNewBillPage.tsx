"use client";

import ContentPage from "@/components/Common/ContentPage/ContentPage";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaProgressTracker } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import CreateNewBillContent, { addBillSteps } from "./CreateNewBillContent";

export default function CreateNewBillPage({
  merchantConfigurationRequest,
}: {
  merchantConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
  >;
}) {
  const merchantConfigurationResponse = use(merchantConfigurationRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<MerchantRoute>();
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(addBillSteps);
  const navigate = () =>
    push(
      `/${params.merchant}/management/bills?${basePageSearchParams.toString()}`
    );

  return (
    <ContentPage
      header="New Bill"
      subHeader="Create a new bill in the bill management system."
      buttonToolTip="Cancel creating a bill and return to bill search."
      onBackClick={navigate}
    >
      {merchantConfigurationResponse.isSuccessful ? (
        <>
          <VegaProgressTracker
            canClickStep={false}
            steps={addBillSteps}
            completedSteps={completedSteps}
            direction="horizontal"
            current={step}
          />
          <CreateNewBillContent
            merchantConfigurations={
              merchantConfigurationResponse.merchantConfigValues
            }
            setStep={setStep}
            setAllComplete={setAllComplete}
            step={step}
          />
        </>
      ) : (
        <ErrorCard
          message={merchantConfigurationResponse.message ?? ""}
          onClose={navigate}
        />
      )}
    </ContentPage>
  );
}
