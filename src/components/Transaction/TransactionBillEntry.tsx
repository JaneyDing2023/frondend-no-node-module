"use client";

import {
  getBillTypeVersion,
  getPaymentBillTypes,
} from "@/app/api/BillTypeActions";
import { getMinMaxAmountConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import useObjectReducer from "@/hooks/useObjectReducer";
import { BillStatus, IBill } from "@/types/Bill.types";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { IMerchantMinMaxAmountConfigurations } from "@/types/configurations/IMerchantMinMaxAmountConfigurations";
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
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInputSelect,
  VegaSkeleton,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { any, append, equals, find, head, map, propEq } from "ramda";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { v4 } from "uuid";
import { AmountIdentifier } from "../AmountIdentifier/AmountIdentifier";
import { BillTypeIdentifier } from "../BillTypeIdentifier/BillTypeIdentifier";
import PageHeader from "../Common/PageHeader";
import PageCard from "../Page/PageCard";

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const findDefaultBillType = (billTypes: IMerchantBillTypeBase[]) =>
  find<IMerchantBillTypeBase>(propEq(true, "isDefaultBillTypeForMerchant"))(
    billTypes
  );

export default function TransactionBillEntry({
  defaultBill,
  footer,
  multiBill,
  onNext,
  renderHeader,
  setIsLoading,
  setIsSubmitting,
  canEditAmount,
}: {
  defaultBill?: IBill;
  footer: React.ReactElement;
  multiBill: boolean;
  onNext: VoidFunction;
  renderHeader: (node: ReactNode) => void;
  setIsLoading?: (value: boolean) => void;
  setIsSubmitting: (value: boolean) => void;
  canEditAmount?: boolean;
}) {
  const [bill, setBill] = useObjectReducer<IBill>(defaultBill ?? ({} as IBill));
  const [configurations, setConfigurations] =
    useState<IMerchantMinMaxAmountConfigurations>();
  const [billTypes, setBillTypes] = useState<IMerchantBillTypeBase[]>([]);
  const [billData, setBillData] = useBillTransactionData();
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
    const results = await getMinMaxAmountConfigurations(merchant);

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

  const getBillTypes = useCallback(
    async (merchant: string) => {
      setLoadingBillTypes(true);
      const results = (await getPaymentBillTypes(merchant)) ?? [];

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
    },
    [defaultBill]
  );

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
    renderHeader(
      <PageHeader
        textPrimary="New Bill"
        textSecondary="Setup a new bill to pay instantly."
      />
    );
  }, [renderHeader]);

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

  const notify = (title: string, message: string) => {
    VegaNotify.open({ title, duration: 0, message, type: "error" });
  };

  const replaceBillInList = (newBill: IBill): IBill[] => {
    if (multiBill) {
      const matchById = (x: IBill) => equals(newBill.id, x.id);

      if (any(matchById, billData)) {
        return map((x: IBill) => (matchById(x) ? newBill : x), billData);
      } else {
        return append(newBill, billData);
      }
    } else {
      return [newBill];
    }
  };

  const onSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const inputBill = e.detail as IBill;
    const billType = billTypes.find(
      (x) => x.billTypeId.toString() === inputBill.billTypeId?.toString()
    );

    inputBill.id = bill?.id ?? v4();
    inputBill.billType = billType?.name || "not found";
    inputBill.identifier1Label = selectedBillTypeVersion?.identifier1?.label;
    inputBill.identifier2Label = selectedBillTypeVersion?.identifier2?.label;
    inputBill.identifier3Label = selectedBillTypeVersion?.identifier3?.label;
    inputBill.identifier4Label = selectedBillTypeVersion?.identifier4?.label;
    inputBill.requiredAmount = inputBill.customAmount ?? inputBill.amount;
    inputBill.billStatus = BillStatus.Unpaid;

    setBillData(replaceBillInList(inputBill));

    onNext();
  };

  return (
    <VegaForm
      data-vega-form="addBillForm"
      onVegaFormSubmit={onSubmit}
      ref={billEntryFormRef}
      disableBlurValidation={true}
    >
      <VegaFlex gap="size-20" direction="col">
        <PageCard
          variant="border"
          header="Bill Details"
          headerVariant="font-h6"
        >
          {loadingConfigurations || loadingBillTypes ? (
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
                  />
                </VegaBox>
              ) : null}
              {loadingBillTypeVersion ? (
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
                  {selectedBillTypeVersion?.amount?.label ? (
                    <AmountIdentifier
                      identifier={selectedBillTypeVersion.amount}
                      disabled={canEditAmount !== undefined && !canEditAmount}
                      vegaFormId="amount"
                      customValue={bill.customAmount?.toString() ?? ""}
                      value={bill.amount?.toString() ?? ""}
                      maxAmount={
                        multiBill ? undefined : configurations?.maxPaymentAmount
                      }
                      minAmount={
                        multiBill ? undefined : configurations?.minPaymentAmount
                      }
                      onVegaChange={(value) => {
                        setBill({ type: "change", prop: "amount", value });
                      }}
                      onCustomAmountVegaChange={(value) =>
                        setBill({ type: "change", prop: "customAmount", value })
                      }
                    />
                  ) : null}
                </>
              )}
            </VegaGrid>
          )}
        </PageCard>
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
