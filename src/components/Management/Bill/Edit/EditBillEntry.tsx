"use client";

import {
  getBillTypeVersion,
  getPaymentBillTypes,
} from "@/app/api/BillTypeActions";
import { getMerchantBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { AmountIdentifier } from "@/components/AmountIdentifier/AmountIdentifier";
import { BillTypeIdentifier } from "@/components/BillTypeIdentifier/BillTypeIdentifier";
import PageCard from "@/components/Page/PageCard";
import PurchaseOrderEntry from "@/components/Payment/CpcData/PurchaseOrderEntry";
import TaxInformationEntry from "@/components/Payment/CpcData/TaxInformationEntry";
import useObjectReducer from "@/hooks/useObjectReducer";
import { BillStatus, IBill, IMerchantBill } from "@/types/Bill.types";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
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
  VegaCard,
  VegaDatePicker,
  VegaFlex,
  VegaForm,
  VegaInputSelect,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { find, head, propEq } from "ramda";
import { useCallback, useEffect, useRef, useState } from "react";
import { v4 } from "uuid";

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const findDefaultBillType = (billTypes: IMerchantBillTypeBase[]) =>
  find<IMerchantBillTypeBase>(propEq(true, "isDefaultBillTypeForMerchant"))(
    billTypes
  );

const notify = (title: string, message: string) => {
  VegaNotify.open({ title, duration: 0, message, type: "error" });
};

export default function EditBillEntry({
  footer,
  onNext,
  setIsLoading,
  savedBill,
  saveBill,
}: {
  footer: React.ReactElement;
  onNext: VoidFunction;
  setIsLoading?: (value: boolean) => void;
  savedBill?: IMerchantBill;
  saveBill: (value: IMerchantBill) => void;
}) {
  const [bill, setBill] = useObjectReducer<IMerchantBill>(
    savedBill ?? ({} as IMerchantBill)
  );
  const [configurations, setConfigurations] =
    useState<IMerchantBillConfiguration>();
  const [billTypes, setBillTypes] = useState<IMerchantBillTypeBase[]>([]);
  const [selectedBillType, setSelectedBillType] =
    useState<IMerchantBillTypeBase>();
  const [selectedBillTypeVersion, setSelectedBillTypeVersion] =
    useState<BillTypeVersion>();
  const [billTypeOptions, setBillTypeOptions] = useState<SelectSourceItem[]>(
    []
  );
  const params = useParams<MerchantRoute>();
  const billEntryFormRef = useRef<HTMLVegaFormElement>(null);

  const [loadingConfigurations, setLoadingConfigurations] = useState(false);
  const [loadingBillTypes, setLoadingBillTypes] = useState(false);
  const [loadingBillTypeVersion, setLoadingBillTypeVersion] = useState(false);

  useEffect(() => {
    if (setIsLoading) {
      setIsLoading(
        loadingConfigurations || loadingBillTypes || loadingBillTypeVersion
      );
    }
  }, [
    loadingConfigurations,
    loadingBillTypes,
    loadingBillTypeVersion,
    setIsLoading,
  ]);

  const clearForm = useCallback(
    (billType?: IMerchantBillTypeBase) => {
      setBill({
        type: "evolve",
        partial: {
          billTypeId: billType?.billTypeId?.toString() ?? "0",
          id1: undefined,
          id2: undefined,
          id3: undefined,
          id4: undefined,
          amount: undefined,
          customAmount: undefined,
          dueDate: undefined,
        },
      });

      billEntryFormRef?.current?.reset({
        billTypeId: billType?.billTypeId,
        billType: billType?.name,
      } as IBill);
    },
    [setBill]
  );

  const getSelectedBillTypeVersion = useCallback(
    async (merchant: string, billTypeId: number) => {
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
    },
    []
  );

  const getMerchantConfigurations = useCallback(async (merchant: string) => {
    setLoadingConfigurations(true);
    const results = await getMerchantBillConfiguration(merchant);

    if (!results.isSuccessful) {
      notify(
        "Error retrieving merchant configuration",
        "There was a problem retrieving merchant configurations that prevent accepting payments."
      );
    } else {
      setConfigurations(results.merchantConfigValues);
    }

    setLoadingConfigurations(false);
  }, []);

  const getBillTypes = useCallback(async (merchant: string) => {
    setLoadingBillTypes(true);
    const results = (await getPaymentBillTypes(merchant)) ?? [];

    if (!results.isSuccessful) {
      notify(
        "Error retrieving bill types",
        results.message || "Unknown error occurred"
      );
    }

    if (results.isSuccessful) {
      setBillTypes(results.billTypes);
      setLoadingBillTypes(false);
    } else {
      notify(
        "Error retrieving bill types",
        results.message || "Unknown error occurred"
      );
    }
  }, []);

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
    if (selectedBillType?.billTypeId) {
      getSelectedBillTypeVersion(params.merchant, selectedBillType.billTypeId);
    }
  }, [
    getSelectedBillTypeVersion,
    params.merchant,
    selectedBillType?.billTypeId,
  ]);

  useEffect(() => {
    getMerchantConfigurations(params.merchant);
    getBillTypes(params.merchant);
  }, [getBillTypes, getMerchantConfigurations, params.merchant]);

  const handleBillTypeSelected = (
    e: VegaInputSelectCustomEvent<SelectValueType<SelectType>>
  ) => {
    const billType = findBillTypeById(billTypes, Number(e.detail as string));

    setSelectedBillType(billType);
    clearForm(billType);
  };

  const onSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    const inputBill = e.detail as IMerchantBill;
    const billType = billTypes.find(
      (x) => x.billTypeId.toString() === inputBill.billTypeId?.toString()
    );

    inputBill.id = bill?.id ?? v4();
    inputBill.billType = billType?.name || "not found";
    inputBill.identifier1Label = selectedBillTypeVersion?.identifier1?.label;
    inputBill.identifier2Label = selectedBillTypeVersion?.identifier2?.label;
    inputBill.identifier3Label = selectedBillTypeVersion?.identifier3?.label;
    inputBill.identifier4Label = selectedBillTypeVersion?.identifier4?.label;

    // Clear identifier values when the label doesn't exist or is empty
    if (!selectedBillTypeVersion?.identifier2?.label) {
      inputBill.id2 = undefined;
    }
    if (!selectedBillTypeVersion?.identifier3?.label) {
      inputBill.id3 = undefined;
    }
    if (!selectedBillTypeVersion?.identifier4?.label) {
      inputBill.id4 = undefined;
    }

    inputBill.requiredAmount = inputBill.customAmount ?? inputBill.amount;
    inputBill.billStatus = BillStatus.Unpaid;
    inputBill.billId = bill?.billId;

    saveBill(inputBill);
    onNext();
  };

  return (
    <VegaForm
      data-vega-form="addBillForm"
      disableBlurValidation={true}
      onVegaFormSubmit={onSubmit}
      ref={billEntryFormRef}
    >
      <VegaFlex gap="size-20" direction="col">
        <PageCard
          variant="border"
          header="Bill Details"
          headerVariant="font-h5"
        >
          {loadingConfigurations || loadingBillTypes ? (
            <VegaFlex direction="col" gap="size-16">
              <VegaFlex direction="row" gap="size-8">
                <VegaBox flexGrow={1}>
                  <VegaSkeleton animated={true} type="image" height="22px" />
                  <VegaSkeleton
                    animated={true}
                    type="image"
                    height="50px"
                    width="100%"
                  />
                </VegaBox>
                <VegaBox flexGrow={1}>
                  <VegaSkeleton animated={true} type="image" height="22px" />
                  <VegaSkeleton
                    animated={true}
                    type="image"
                    height="50px"
                    width="100%"
                  />
                </VegaBox>
              </VegaFlex>

              <VegaBox>
                <VegaSkeleton animated={true} type="image" height="22px" />
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="50px"
                  width="100%"
                />
              </VegaBox>

              <VegaBox>
                <VegaSkeleton animated={true} type="image" height="22px" />
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="50px"
                  width="100%"
                />
              </VegaBox>

              <VegaBox>
                <VegaSkeleton animated={true} type="image" height="22px" />
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="50px"
                  width="100%"
                />
              </VegaBox>

              <VegaBox>
                <VegaSkeleton animated={true} type="image" height="22px" />
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="50px"
                  width="100%"
                />
              </VegaBox>

              <VegaBox>
                <VegaSkeleton animated={true} type="image" height="22px" />
                <VegaSkeleton
                  animated={true}
                  type="image"
                  height="50px"
                  width="100%"
                />
              </VegaBox>
            </VegaFlex>
          ) : (
            <>
              {billTypeOptions && billTypeOptions.length > 0 ? (
                <>
                  <VegaFlex direction="row" gap="size-16">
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
                    />{" "}
                    {selectedBillTypeVersion?.amount?.label ? (
                      <AmountIdentifier
                        identifier={selectedBillTypeVersion.amount}
                        vegaFormId="amount"
                        customValue={bill.customAmount?.toString() || ""}
                        value={bill.amount?.toString() || ""}
                        maxAmount={configurations?.maxPaymentAmount}
                        minAmount={configurations?.minPaymentAmount}
                        onVegaChange={(value) => {
                          setBill({
                            type: "change",
                            prop: "amount",
                            value: value,
                          });
                        }}
                        onCustomAmountVegaChange={(value) =>
                          setBill({
                            type: "change",
                            prop: "customAmount",
                            value: value,
                          })
                        }
                      />
                    ) : null}
                  </VegaFlex>
                  <VegaDatePicker
                    label="Due Date"
                    data-vega-form="dueDate"
                    mode="single"
                    format="MM-DD-YYYY"
                    required
                    value={bill.dueDate ?? ""}
                    onVegaChange={(e) => {
                      setBill({
                        type: "change",
                        prop: "dueDate",
                        value: e.detail as string,
                      });
                    }}
                  />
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
              ) : null}
            </>
          )}
        </PageCard>
        {configurations?.l2DataEnabled ? (
          <>
            {!loadingConfigurations &&
            !loadingBillTypes &&
            !loadingBillTypeVersion ? (
              <>
                <VegaCard padding="size-24" variant="border">
                  <PurchaseOrderEntry
                    cpcRequest={bill}
                    setCpcRequest={setBill}
                  />
                </VegaCard>
                <VegaCard padding="size-24" variant="border">
                  <TaxInformationEntry
                    cpcRequest={bill}
                    setCpcRequest={setBill}
                  />
                </VegaCard>
              </>
            ) : (
              <>
                <VegaFlex direction="col" gap="size-20">
                  <PageCard
                    variant="border"
                    header="Purchase Order Details"
                    headerVariant="font-h5"
                  >
                    <VegaFlex direction="col">
                      <VegaBox flexGrow={1}>
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="22px"
                        />
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="50px"
                          width="100%"
                        />
                      </VegaBox>
                    </VegaFlex>
                  </PageCard>
                  <PageCard
                    variant="border"
                    header="Tax Information"
                    headerVariant="font-h5"
                  >
                    <VegaFlex direction="col" gap="size-20">
                      <VegaFlex direction="row" gap="size-20">
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="22px"
                        />
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="22px"
                        />
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="22px"
                        />
                      </VegaFlex>
                      <VegaBox flexGrow={1}>
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="22px"
                        />
                        <VegaSkeleton
                          animated={true}
                          type="image"
                          height="50px"
                          width="100%"
                        />
                      </VegaBox>
                    </VegaFlex>
                  </PageCard>
                </VegaFlex>
              </>
            )}
          </>
        ) : null}
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
