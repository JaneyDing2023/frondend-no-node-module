"use client";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useState } from "react";
import DeleteFutureDatedTransactionContent from "./DeleteFutureDatedTransactionContent";

export default function DeleteFutureDatedTransactionModal() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const basePageSearchParams = useBasePageSearchParams();
  const [showCloseButton, setShowCloseButton] = useState(true);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);

  const handleCloseButton = () => {
    if (equals(progressState, ProgressState.Succeeded)) {
      push(
        `/${params.merchant}/transactions/futuredated?${basePageSearchParams.toString()}`
      );
    } else {
      push(`/${params.merchant}/transactions/futuredated/${params.id}/details`);
    }
  };

  return (
    <VegaModalWrapper
      showCloseButton={showCloseButton}
      onClose={handleCloseButton}
      contentSlot={(onCancel: VoidFunction) => (
        <DeleteFutureDatedTransactionContent
          headerSlotRender={(children) => (
            <div slot="modal-title">{children}</div>
          )}
          progressState={progressState}
          setProgressState={setProgressState}
          onCancel={onCancel}
          setShowCloseButton={setShowCloseButton}
        />
      )}
    />
  );
}
