"use client";

import { updateRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import {
  IPayorForm,
  mapSelectedFieldsToConfigValues,
} from "@/components/Management/PayorFields/PayorFieldsContent.types";
import PageCard from "@/components/Page/PageCard";
import usePayorFields from "@/hooks/usePayorFields";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { ProgressState } from "@/types/enums/ProgressState";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaBox,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaForm,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import PayorFieldsProgressModal from "./PayorFieldsProgressModal";

export default function PayorFieldsContent({
  merchantPayorFieldConfiguration,
}: {
  merchantPayorFieldConfiguration: IMerchantRequiredPayorFieldConfiguration;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const formPayorFields = useRef<HTMLVegaFormElement>(null);
  const [allPayorFields, enabledPayorFields] = usePayorFields(
    merchantPayorFieldConfiguration
  );

  const [selectedFields, setSelectedFields] =
    useState<string[]>(enabledPayorFields);

  const [modalOpen, setModalOpen] = useState(false);
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [error, setError] = useState("Unknown Error Occured");

  const handleSubmit = async (payorfields: IPayorForm) => {
    setSelectedFields(payorfields.selectedFields);
    saveFields(payorfields.selectedFields);
  };

  const saveFields = async (fields: string[]) => {
    setModalOpen(true);
    setProgressState(ProgressState.InProgress);

    const result = await updateRequiredPayorFieldConfigurations(
      params.merchant,
      mapSelectedFieldsToConfigValues(fields)
    );

    if (result.isSuccessful) {
      setProgressState(ProgressState.Succeeded);
    } else {
      setProgressState(ProgressState.Failed);
      if (result.message) {
        setError(result.message);
      }
    }
  };

  return (
    <>
      <VegaFlex gap="size-32" direction="col">
        <VegaBox>
          <PageHeaderWithBackButton
            textPrimary="Payor Fields"
            textSecondary="Determine what fields to collect during payment."
            onClick={() => push(`/${params.merchant}/management/`)}
          />
        </VegaBox>
        <VegaCard padding="size-32">
          <VegaFlex gap="size-24" direction="col">
            <VegaFlex
              gap="size-16"
              justifyContent="space-between"
              alignItems="center"
            >
              <PageHeader
                textPrimary="Edit Payor Fields"
                textSecondary="Choose the fields you want to display as mandatory fields on the payment summary page, as well as when setting up a customer profile or entering guest details."
                variant="font-h5"
              />
            </VegaFlex>

            <VegaForm
              ref={formPayorFields}
              data-vega-form="formPayorFields"
              onVegaFormSubmit={(e) => {
                e.preventDefault();
                handleSubmit(e.detail as IPayorForm);
              }}
            >
              <VegaFlex direction="col" gap="size-20">
                <PageCard
                  variant="border"
                  header="Payor Fields"
                  headerVariant="font-h5"
                >
                  <VegaSelectionTileGroup
                    id="selectedFields"
                    data-vega-form="selectedFields"
                    selectType="checkbox"
                    value={selectedFields}
                  >
                    {allPayorFields.map((field) => (
                      <VegaSelectionTile
                        id={field.configKey}
                        key={field.configKey}
                        title={field.displayName}
                        value={field.configKey}
                      ></VegaSelectionTile>
                    ))}
                  </VegaSelectionTileGroup>
                </PageCard>
                <VegaFlex gap="size-12" justifyContent="end">
                  <VegaButton
                    id="payorfields-save-changes"
                    label="Save Changes"
                    iconAlign="right"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaForm>
          </VegaFlex>
        </VegaCard>
      </VegaFlex>
      <PayorFieldsProgressModal
        modalOpen={modalOpen}
        errorText={error}
        progressState={progressState}
        setOpen={(value) => setModalOpen(value)}
        onTryAgain={() => saveFields(selectedFields)}
      />
    </>
  );
}
