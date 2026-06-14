"use client";

import {
  getBillTypeVersion,
  getPaymentPlanEligibleBillTypes,
} from "@/app/api/BillTypeActions";
import { IMerchantBillTypeBase } from "@/app/api/types/BillType.types";
import { BillTypeIdentifier } from "@/components/BillTypeIdentifier/BillTypeIdentifier";
import PageCard from "@/components/Page/PageCard";
import useObjectReducer from "@/hooks/useObjectReducer";
import { IBill } from "@/types/Bill.types";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  SelectSourceItem,
  SelectType,
  SelectValueType,
  VegaFormCustomEvent,
  VegaInputSelectCustomEvent,
  VegaNotify,
} from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInputSelect,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { find, head, propEq } from "ramda";
import { useCallback, useEffect, useRef, useState } from "react";
import { IScheduledPaymentBill } from "./SetupPage.types";

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const findDefaultBillType = (billTypes: IMerchantBillTypeBase[]) =>
  find<IMerchantBillTypeBase>(propEq(true, "isDefaultBillTypeForMerchant"))(
    billTypes
  );

export default function BillInformationForm({
  defaultBill,
  setStep,
  onSubmit,
}: {
  defaultBill?: IScheduledPaymentBill;
  setStep: (step: number) => void;
  onSubmit: (bill: IScheduledPaymentBill) => void;
}) {
  const [bill, setBill] = useObjectReducer<IScheduledPaymentBill>(
    defaultBill ?? ({} as IScheduledPaymentBill)
  );
  const [billTypes, setBillTypes] = useState<IMerchantBillTypeBase[]>([]);
  const [selectedBillType, setSelectedBillType] =
    useState<IMerchantBillTypeBase>();
  const [selectedBillTypeVersion, setSelectedBillTypeVersion] =
    useState<BillTypeVersion>();
  const [billTypeOptions, setBillTypeOptions] = useState<SelectSourceItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams<MerchantRoute>();
  const billEntryFormRef = useRef<HTMLVegaFormElement>(null);

  const [loadingBillTypes, setLoadingBillTypes] = useState(false);
  const [loadingBillTypeVersion, setLoadingBillTypeVersion] = useState(false);

  const notify = (title: string, message: string) => {
    VegaNotify.open({ title, duration: 0, message, type: "error" });
  };

  useEffect(() => {
    if (setIsLoading) {
      setIsLoading(loadingBillTypes || loadingBillTypeVersion);
    }
  }, [loadingBillTypes, loadingBillTypeVersion, setIsLoading]);

  useEffect(() => {
    if (billTypes && billTypes.length > 0) {
      let billType: IMerchantBillTypeBase | undefined;

      if (bill?.billTypeId) {
        billType = findBillTypeById(billTypes, Number(bill?.billTypeId) || 0);
      } else {
        billType = findDefaultBillType(billTypes);
      }

      if (!billType) {
        billType = head(billTypes);
      }

      setSelectedBillType(billType);
      setBillTypeOptions(() =>
        billTypes.map((b) => ({
          id: b.billTypeId.toString(),
          displayName: b.name,
        }))
      );
    }
  }, [bill?.billTypeId, billTypes]);

  useEffect(() => {
    const getSelectedBillTypeVersion = async (
      merchant: string,
      billTypeId: number
    ) => {
      setLoadingBillTypeVersion(true);
      const results = await getBillTypeVersion(merchant, billTypeId);

      if (results.isSuccessful) {
        setSelectedBillTypeVersion(results.billTypeVersion);
      } else {
        setSelectedBillTypeVersion(undefined);
        notify(
          "Error retrieving bill type version",
          results.message || "Unknown error occurred"
        );
      }
      setLoadingBillTypeVersion(false);
    };

    if (selectedBillType?.billTypeId) {
      getSelectedBillTypeVersion(params.merchant, selectedBillType.billTypeId);
    }
  }, [params.merchant, selectedBillType?.billTypeId]);

  useEffect(() => {
    const getBillTypes = async (merchant: string) => {
      setLoadingBillTypes(true);
      const results = (await getPaymentPlanEligibleBillTypes(merchant)) ?? [];

      if (results.isSuccessful) {
        setBillTypes(results.billTypes);
      } else {
        notify(
          "Error retrieving bill types",
          results.message || "Unknown error occurred"
        );
      }
      setLoadingBillTypes(false);
      billEntryFormRef.current?.setValue(defaultBill);
    };

    getBillTypes(params.merchant);
  }, [defaultBill, params.merchant]);

  const clearForm = useCallback(
    (billType?: IMerchantBillTypeBase) => {
      setBill({
        type: "evolve",
        partial: {
          billTypeId: billType?.billTypeId ?? 0,
          billTypeVersionId: selectedBillTypeVersion?.billTypeVersionId ?? 0,
          id1: undefined,
          id2: undefined,
          id3: undefined,
          id4: undefined,
        },
      });

      billEntryFormRef?.current?.reset({
        billTypeId: billType?.billTypeId,
        billType: billType?.name,
      } as IBill);
    },
    [selectedBillTypeVersion?.billTypeVersionId, setBill]
  );

  const handleBillTypeSelected = (
    e: VegaInputSelectCustomEvent<SelectValueType<SelectType>>
  ) => {
    const billType = findBillTypeById(billTypes, Number(e.detail as string));

    setSelectedBillType(billType);
    clearForm(billType);
  };

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    const inputBill = e.detail as IScheduledPaymentBill;

    inputBill.billTypeId = selectedBillType?.billTypeId ?? 0;
    inputBill.billTypeVersionId =
      selectedBillTypeVersion?.billTypeVersionId ?? 0;

    onSubmit(inputBill);
  };

  return (
    <VegaForm
      data-vega-form="bill-entry-form"
      onVegaFormSubmit={handleSubmit}
      ref={billEntryFormRef}
      disableBlurValidation={true}
    >
      <VegaFlex gap="size-20" direction="col">
        <PageCard
          variant="border"
          header="Bill Details"
          headerVariant="font-h5"
        >
          {isLoading ? (
            <VegaFlex direction="col" gap="size-8">
              <VegaSkeleton animated={true} type="image" height="22px" />
              <VegaSkeleton
                animated={true}
                type="image"
                height="50px"
                width="100%"
              />
            </VegaFlex>
          ) : (
            <VegaGrid column={2} gap="size-16">
              {billTypeOptions && billTypeOptions.length > 0 ? (
                <VegaBox gridColumn="1 / span 2">
                  <VegaInputSelect
                    id="billType"
                    data-vega-form="billTypeId"
                    label="Bill Type"
                    placeholder="-Select-"
                    autoValidation={true}
                    value={selectedBillType?.billTypeId?.toString()}
                    source={billTypeOptions}
                    selectType="single"
                    onVegaChange={handleBillTypeSelected}
                    vegaDropdownProps={{
                      searchable: false,
                    }}
                  />
                </VegaBox>
              ) : null}
              {isLoading ? (
                <>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                  <VegaFlex direction="col" gap="size-8">
                    <VegaSkeleton animated={true} type="image" height="22px" />
                    <VegaSkeleton
                      animated={true}
                      type="image"
                      height="50px"
                      width="100%"
                    />
                  </VegaFlex>
                </>
              ) : (
                <>
                  {selectedBillTypeVersion?.identifier1?.label ? (
                    <BillTypeIdentifier
                      identifier={selectedBillTypeVersion.identifier1}
                      vegaFormId="id1"
                      value={bill.id1 ?? ""}
                      onVegaChange={(value) =>
                        setBill({ type: "change", prop: "id1", value })
                      }
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier2?.label ? (
                    <BillTypeIdentifier
                      identifier={selectedBillTypeVersion.identifier2}
                      vegaFormId="id2"
                      value={bill.id2 ?? ""}
                      onVegaChange={(value) =>
                        setBill({ type: "change", prop: "id2", value })
                      }
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier3?.label ? (
                    <BillTypeIdentifier
                      identifier={selectedBillTypeVersion.identifier3}
                      vegaFormId="id3"
                      value={bill.id3 ?? ""}
                      onVegaChange={(value) =>
                        setBill({ type: "change", prop: "id3", value })
                      }
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier4?.label ? (
                    <BillTypeIdentifier
                      identifier={selectedBillTypeVersion.identifier4}
                      vegaFormId="id4"
                      value={bill.id4 ?? ""}
                      onVegaChange={(value) =>
                        setBill({ type: "change", prop: "id4", value })
                      }
                    />
                  ) : null}
                </>
              )}
            </VegaGrid>
          )}
        </PageCard>
        <VegaFlex gap="size-8" justifyContent="end">
          {isLoading ? (
            <>
              <VegaSkeleton
                animated={true}
                type="ellipse"
                height="40px"
                width="107px"
              />
              <VegaSkeleton
                animated={true}
                type="ellipse"
                height="40px"
                width="103px"
              />
            </>
          ) : (
            <>
              <VegaButton
                id="bill-info-back-button"
                variant="secondary"
                label="Back"
                icon="fa-solid fa-chevron-left"
                onVegaClick={() => setStep(0)}
              />
              <VegaButton
                id="bill-info-next-button"
                variant="primary"
                type="submit"
                label="Next"
                icon="fa-solid fa-chevron-right"
                iconAlign="right"
              />
            </>
          )}
        </VegaFlex>
      </VegaFlex>
    </VegaForm>
  );
}
