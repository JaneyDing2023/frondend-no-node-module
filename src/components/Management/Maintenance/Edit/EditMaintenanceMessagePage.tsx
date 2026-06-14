"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import mapLanguageConfigurations from "@/mappers/mapLanguageConfigurationToString";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantMaintenanceMessageConfiguration } from "@/types/configurations/IMerchantMaintenanceMessageConfiguration";
import { MerchantApplicationConfigurationResult } from "@/types/configurations/MerchantApplicationConfigurationResult";
import { MaintenanceMessageDetailResult } from "@/types/maintenanceMessages";
import { use } from "react";
import EditMaintenanceMessageContent from "./EditMaintenanceMessageContent";

export default function EditMaintenanceMessagePage({
  messageDetailRequest,
  applicationsRequest,
  maintenanceMessageConfigurationRequest,
}: {
  messageDetailRequest: Promise<MaintenanceMessageDetailResult>;
  applicationsRequest: Promise<MerchantApplicationConfigurationResult>;
  maintenanceMessageConfigurationRequest: Promise<
    MerchantConfigurationResult<IMerchantMaintenanceMessageConfiguration>
  >;
}) {
  const applicationConfigurationResponse = use(applicationsRequest);
  const merchantConfiguration = use(maintenanceMessageConfigurationRequest);
  const messageDetail = use(messageDetailRequest);

  const messages = useConcatNonEmptyString([
    applicationConfigurationResponse.isSuccessful
      ? ""
      : applicationConfigurationResponse.message,
    merchantConfiguration.isSuccessful ? "" : merchantConfiguration.message,
    messageDetail.isSuccessful ? "" : messageDetail.message,
  ]);

  if (
    applicationConfigurationResponse.isSuccessful &&
    merchantConfiguration.isSuccessful &&
    messageDetail.isSuccessful
  ) {
    const languages = mapLanguageConfigurations(
      merchantConfiguration.merchantConfigValues
    );
    return (
      <EditMaintenanceMessageContent
        detail={messageDetail.detail}
        applications={applicationConfigurationResponse.merchantApplications}
        languages={languages}
        localTimeZone={merchantConfiguration.merchantConfigValues.localTimeZone}
      />
    );
  } else {
    return <ErrorCard message={messages} />;
  }
}
