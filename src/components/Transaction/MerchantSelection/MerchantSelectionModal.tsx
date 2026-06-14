"use client";

import { getMerchantMultiBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import PageHeader from "@/components/Common/PageHeader";
import PageCard from "@/components/Page/PageCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useMerchants } from "@/hooks/useMerchants";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaButton,
  VegaFlex,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const notify = (title: string, message: string) => {
  VegaNotify.open({
    title,
    duration: 0,
    message,
    type: "error",
  });
};

export default function MerchantSelectionModal() {
  const [billData] = useBillTransactionData();
  const [acceptsBlindPayments, setAcceptsBlindPayments] = useState(false);
  const [multipleBillPayments, setMultipleBillPayments] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoadingConfiguration, setIsLoadingConfiguration] = useState(false);
  const userMerchants = useMerchants();
  const params = useParams<MerchantRoute>();
  const [selectedMerchantKey, setSelectedMerchantKey] = useState(
    () =>
      userMerchants.find((m) => m.name === decodeURIComponent(params.merchant))
        ?.name ??
      userMerchants[0]?.name ??
      ""
  );
  const { push } = useRouter();

  const getMerchantConfiguration = async (merchant: string) => {
    setIsLoadingConfiguration(true);
    const response = await getMerchantMultiBillConfiguration(merchant);

    if (response.isSuccessful) {
      setIsError(false);
      setAcceptsBlindPayments(
        response.merchantConfigValues.isAcceptingBlindPayments
      );
      setMultipleBillPayments(
        response.merchantConfigValues.multipleBillPaymentsAllowed
      );
    } else {
      setIsError(true);
      notify(
        `Error retrieving the configuration of the selected merchant account '${merchant}'`,
        response.message || "Unknown error occurred"
      );
    }

    setIsLoadingConfiguration(false);
  };

  useEffect(() => {
    getMerchantConfiguration(selectedMerchantKey);
  }, [selectedMerchantKey]);

  if (multipleBillPayments && billData.length > 0) {
    push(`/${params.merchant}/transactions/bills`);
  } else {
    return (
      <VegaModalWrapper
        showCloseButton={true}
        onClose={() => {
          push(`/${params.merchant}/transactions`);
        }}
        contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) => (
          <>
            <div slot="modal-title">
              <PageHeader
                textPrimary="Merchant Selection"
                textSecondary="Choose a merchant before creating a bill to keep your records accurate."
              />
            </div>
            <PageCard
              variant="border"
              header="Select a Merchant"
              subHeader="Use the dropdown below to select a merchant."
            >
              <VegaInputSelect
                label="Select Merchant"
                source={userMerchants.map((m) => ({
                  id: m.name,
                  displayName: m.friendlyName,
                }))}
                placeholder="Select Merchant"
                required={true}
                value={selectedMerchantKey}
                onVegaChange={(e) =>
                  setSelectedMerchantKey((e.detail as string) ?? "")
                }
              />
            </PageCard>
            <div slot="modal-footer">
              <VegaFlex direction="row" gap="size-12" justifyContent="end">
                <VegaButton
                  variant="secondary"
                  label="Cancel"
                  onVegaClick={() => {
                    onCancel();
                  }}
                />
                <VegaButton
                  label="Confirm Merchant"
                  loading={isLoadingConfiguration}
                  disabled={isError}
                  onVegaClick={() => {
                    onFinish();
                    push(
                      `/${selectedMerchantKey}/transactions/${acceptsBlindPayments ? (multipleBillPayments ? "billentry/multiple" : "billentry/single") : "search"}`
                    );
                  }}
                ></VegaButton>
              </VegaFlex>
            </div>
          </>
        )}
      />
    );
  }
}
