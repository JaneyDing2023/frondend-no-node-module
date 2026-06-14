"use client";
import { updateMerchantMaintenanceMessage } from "@/app/api/maintenanceMessages/MaintenanceMessageActions";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { IMerchantApplicationConfiguration } from "@/types/configurations/IMerchantApplicationConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { IMaintenanceMessage } from "@/types/maintenanceMessages";
import MaintenanceMessageRoute from "@/types/routes/MaintenanceMessageRoute";
import { useParams } from "next/navigation";
import { useState } from "react";
import MaintenanceMessageEntryContent from "../Shared/MaintanceMessageEntryContent";
import { IMaintenanceMessageEntryRequest } from "../Shared/MaintenanceMessageEntryContent.types";
import EditMaintenanceMessageProcessingModal from "./EditMaintenanceMessageProcessingModal";

export default function EditMaintenanceMessageContent({
  detail,
  applications,
  languages,
  localTimeZone,
}: {
  detail: IMaintenanceMessage;
  applications: IMerchantApplicationConfiguration[];
  languages: string[];
  localTimeZone: number;
}) {
  const { push } = useRouter();
  const params = useParams<MaintenanceMessageRoute>();
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    "Unknown error occured when updating maintenance message."
  );

  const handleSubmit = async (
    request: IMaintenanceMessageEntryRequest,
    setAllComplete: VoidFunction
  ) => {
    setIsProgressModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const req = {
      ...request,
      maintenanceMessageId: Number(params.id),
    };

    const result = await updateMerchantMaintenanceMessage(params.merchant, req);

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
        currentMessageDetail={detail}
        header={
          <PageHeaderWithBackButton
            textPrimary="Edit Maintenance Message"
            textSecondary="Enter fields to update the maintenance message."
            onClick={navigate}
          />
        }
        processingModal={(onTryAgain) => (
          <EditMaintenanceMessageProcessingModal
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
