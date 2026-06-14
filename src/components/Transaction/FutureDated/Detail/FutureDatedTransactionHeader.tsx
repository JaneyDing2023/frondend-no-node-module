"use client";

import { getFutureDatedTransactionHistoryById } from "@/app/api/FutureDatedPaymentActions";
import PageHeader from "@/components/Common/PageHeader";
import { useApplicationToNames } from "@/hooks/useApplicationToNames";
import { useRouter } from "@/i18n/navigation";
import { Application } from "@/types/enums/Application";
import { FutureDatedTransactionHistoryResponse } from "@/types/FutureDatedTransaction.types";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import {
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaFlex,
  VegaFont,
  VegaIcon,
  VegaModal,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { useCallback, useMemo, useState } from "react";
import FutureDatedTransactionChip from "../Search/FutureDatedTransactionChip";
import FutureDatedTransactionChangeLog from "./ChangeLog/FutureDatedTransactionChangeLog";

export default function FutureDatedTransactionHeader({
  application,
  attempts,
  createdByUserName,
  isCancelled,
  isSuccessful,
  transactionDate,
  transactionId,
}: {
  application: Application;
  attempts: number;
  createdByUserName: string;
  isCancelled: boolean;
  isSuccessful: boolean;
  transactionDate: string;
  transactionId: number;
}) {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyResponse, setHistoryResponse] =
    useState<FutureDatedTransactionHistoryResponse>({
      isSuccessful: false,
      message: "",
    });
  const applicationName = useApplicationToNames(application);
  const processedInfo = useMemo(() => {
    return `Will process on ${format(transactionDate, "MM-dd-yyyy")} by ${createdByUserName || "Unknown"}`;
  }, [transactionDate, createdByUserName]);
  const params = useParams<TransactionRoute>();
  const { push } = useRouter();

  const getHistory = useCallback(async () => {
    setIsHistoryModalOpen(true);
    setIsHistoryLoading(true);

    const response = await getFutureDatedTransactionHistoryById(
      params.merchant,
      params.id
    );

    setHistoryResponse(response);
    setIsHistoryLoading(false);
  }, [params.merchant, params.id]);

  const handleActionsButtonClicked = (key: string) => {
    if (equals("edit", key)) {
      push(`/${params.merchant}/transactions/futuredated/${params.id}/edit`);
    } else if (equals("viewchanges", key)) {
      getHistory();
    } else if (equals("delete", key)) {
      push(`/${params.merchant}/transactions/futuredated/${params.id}/delete`);
    }
  };

  return (
    <>
      <VegaFlex direction="col" gap="size-8">
        <VegaFlex
          direction="row"
          gap="size-12"
          alignItems="center"
          justifyContent="space-between"
        >
          <VegaFlex direction="row" gap="size-12">
            <FutureDatedTransactionChip
              isCancelled={isCancelled}
              isSuccessful={isSuccessful}
              attempts={attempts}
            />
            <VegaFont variant="font-h5">Transaction</VegaFont>
            <VegaFlex gap="size-4" alignItems="center">
              <VegaIcon icon="fa-solid fa-hashtag" color="text-secondary" />
              <VegaFont variant="font-field-label-lg" color="text-secondary">
                {transactionId}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
          {isCancelled || isSuccessful ? (
            <VegaButton
              label="View Change Log"
              icon="fa-regular fa-clock-rotate-left"
              onVegaClick={getHistory}
            />
          ) : (
            <VegaButtonGroup
              id="transactionActions"
              onVegaClick={(e) => handleActionsButtonClicked(e.detail)}
              iconAlign="left"
            >
              <VegaButtonGroupItem
                itemKey="edit"
                label="Edit Payment"
                icon="fa-solid fa-pen-to-square"
              />
              <VegaButtonGroupItem
                itemKey="otherActions"
                icon="fa-solid fa-chevron-down"
                dropdownProps={{
                  trigger: "click",
                }}
                dropdownSource={[
                  {
                    key: "viewchanges",
                    label: "View Change Log",
                    prefixIcon: "fa-regular fa-clock-rotate-left",
                  },
                  ...(!isCancelled && !isSuccessful && attempts < 3
                    ? [
                        {
                          key: "delete",
                          label: "Delete Payment",
                          prefixIcon: "fa-regular fa-trash-xmark",
                          danger: true,
                        },
                      ]
                    : []),
                ]}
              />
            </VegaButtonGroup>
          )}
        </VegaFlex>
        {transactionDate ? (
          <VegaFlex gap="size-8" alignItems="center">
            <VegaIcon icon="fa-light fa-calendar-time" />
            <VegaFont variant="font-field-value">{processedInfo}</VegaFont>
          </VegaFlex>
        ) : null}
        <VegaFlex gap="size-8" alignItems="center">
          <VegaIcon icon="fa-light fa-circle-nodes"></VegaIcon>
          <VegaFont variant="font-field-value">{applicationName}</VegaFont>
        </VegaFlex>
      </VegaFlex>
      <VegaModal
        open={isHistoryModalOpen}
        handleClose={() => {
          setIsHistoryModalOpen(false);
          return true;
        }}
      >
        <div slot="modal-title">
          <PageHeader
            textPrimary="View Change Log"
            textSecondary="View the information that has been changed about this payment."
          />
        </div>
        <VegaFlex direction="col" gap="size-20">
          {isHistoryLoading ? (
            <VegaSkeleton
              animated={true}
              type="image"
              width="100%"
              height={93}
            />
          ) : (
            <FutureDatedTransactionChangeLog
              response={historyResponse}
              onClose={() => setIsHistoryModalOpen(false)}
            />
          )}
        </VegaFlex>
        <div slot="modal-footer">
          <VegaFlex justifyContent="end">
            <VegaButton
              label="Close"
              onVegaClick={() => setIsHistoryModalOpen(false)}
            />
          </VegaFlex>
        </div>
      </VegaModal>
    </>
  );
}
