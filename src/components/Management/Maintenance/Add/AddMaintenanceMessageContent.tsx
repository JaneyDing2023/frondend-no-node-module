"use client";
import { createMerchantMaintenanceMessage } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { IMerchantApplicationConfiguration } from "@/types/configurations/IMerchantApplicationConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { useState } from "react";
import MaintenanceMessageEntryContent from "../Shared/MaintanceMessageEntryContent";
import { IMaintenanceMessageEntryRequest } from "../Shared/MaintenanceMessageEntryContent.types";
import AddMaintenanceMessageProcessingModal from "./AddMaintenanceMessageProcessingModal";

export default function AddMaintenanceMessageContent({
  applications,
  languages,
  localTimeZone,
}: {
  applications: IMerchantApplicationConfiguration[];
  languages: string[];
  localTimeZone: number;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    "Unknown error occured when saving maintenance message."
  );

  const handleSubmit = async (
    request: IMaintenanceMessageEntryRequest,
    setAllComplete: VoidFunction
  ) => {
    setIsProgressModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const result = await createMerchantMaintenanceMessage(
      params.merchant,
      request
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
      setAllComplete();
    } else {
      if (result.message) {
        setErrorMessage(result.message);
      }
      setProgressState(ProgressState.Failed);
    }
  };

  const navigate = () => push(`/${params.merchant}/management/maintenance`);

  return (
    <>
      <MaintenanceMessageEntryContent
        applications={applications}
        languages={languages}
        localTimeZone={localTimeZone}
        handleSubmitChanges={handleSubmit}
        header={
          <PageHeaderWithBackButton
            textPrimary="New Maintenance Message"
            textSecondary="Enter fields to set up a new maintenance message."
            onClick={navigate}
          />
        }
        processingModal={(onTryAgain) => (
          <AddMaintenanceMessageProcessingModal
            open={isProgressModalOpen}
            setOpen={setIsProgressModalOpen}
            progressState={progressState}
            errorMessage={errorMessage}
            onTryAgain={onTryAgain}
          />
        )}
      />
    </>
  );
}
