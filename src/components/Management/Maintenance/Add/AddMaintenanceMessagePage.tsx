"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import mapLanguageConfigurations from "@/mappers/mapLanguageConfigurationToString";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantMaintenanceMessageConfiguration } from "@/types/configurations/IMerchantMaintenanceMessageConfiguration";
import { MerchantApplicationConfigurationResult } from "@/types/configurations/MerchantApplicationConfigurationResult";
import { use } from "react";
import AddMaintenanceMessageContent from "./AddMaintenanceMessageContent";

export default function AddMaintenanceMessagePage({
  applicationsRequest,
  maintenanceMessageConfigurationRequest,
}: {
  applicationsRequest: Promise<MerchantApplicationConfigurationResult>;
  maintenanceMessageConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantMaintenanceMessageConfiguration>
  >;
}) {
  const applicationConfigurationResponse = use(applicationsRequest);
  const merchantConfiguration = use(maintenanceMessageConfigurationRequest);

  const messages = useConcatNonEmptyString([
    applicationConfigurationResponse.isSuccessful
      ? ""
      : applicationConfigurationResponse.message,
    merchantConfiguration.isSuccessful ? "" : merchantConfiguration.message,
  ]);

  if (
    applicationConfigurationResponse.isSuccessful &&
    merchantConfiguration.isSuccessful
  ) {
    const languages = mapLanguageConfigurations(
      merchantConfiguration.merchantConfigValues
    );
    return (
      <AddMaintenanceMessageContent
        applications={applicationConfigurationResponse.merchantApplications}
        languages={languages}
        localTimeZone={merchantConfiguration.merchantConfigValues.localTimeZone}
      />
    );
  } else {
    return <ErrorCard message={messages} />;
  }
}
