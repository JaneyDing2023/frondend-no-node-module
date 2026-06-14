"use client";

import {
  getBillTypeVersion,
  getPaymentBillTypes,
} from "@/app/api/BillTypeActions";
import PageHeader from "@/components/Common/PageHeader";
import InputSkeleton from "@/components/Skeletons/InputSkeleton";
import useMap from "@/hooks/useMap";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { FutureDatedTransactionSearchParamKeys } from "@/types/searchParams/FutureDatedTransactionSearchParamKeys";
import { SearchType } from "@/types/SearchType";
import {
  SelectSourceItem,
  VegaFormCustomEvent,
  VegaNotify,
} from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaButtonLink,
  VegaCard,
  VegaDatePicker,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputRange,
  VegaInputSelect,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, find, head, length, not, propEq } from "ramda";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdvancedSearchCriteria } from "./FutureDatedTransactionSearch.types";

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const findBillTypeByName = (
  billTypes: IMerchantBillTypeBase[],
  name?: string
) => find<IMerchantBillTypeBase>(propEq(name, "name"))(billTypes);

const notify = (title: string, message: string) => {
  VegaNotify.open({ title, duration: 0, message, type: "error" });
};

export default function AdvancedFutureDatedTransactionSearchModal({
  defaultSearchParams,
  setSearchParams,
  isOpen,
  setIsOpen,
}: {
  defaultSearchParams: ReadonlyMap<
    FutureDatedTransactionSearchParamKeys,
    string
  >;
  setSearchParams: (
    partial: ReadonlyMap<FutureDatedTransactionSearchParamKeys, string>
  ) => void;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const [
    currentSearchParams,
    mutateSearchParamsMap,
    mergeSearchParamsMap,
    replaceSearchParamsMap,
  ] = useMap(
    () =>
      new Map<FutureDatedTransactionSearchParamKeys, string>([
        ...defaultSearchParams,
        ["searchType", SearchType.Advanced],
      ])
  );
  const [billTypes, setBillTypes] = useState<IMerchantBillTypeBase[]>([]);
  const [selectedBillType, setSelectedBillType] =
    useState<IMerchantBillTypeBase>();
  const [selectedBillTypeVersion, setSelectedBillTypeVersion] =
    useState<BillTypeVersion>();
  const [billTypeOptions, setBillTypeOptions] = useState<SelectSourceItem[]>(
    []
  );
  const [processingBillTypes, setProcessingBillTypes] = useState(true);
  const [processingBillTypeVersions, setProcessingBillTypeVersions] =
    useState(false);
  const params = useParams<MerchantRoute>();
  const advSearchForm = useRef<HTMLVegaFormElement>(null);

  const getBillTypes = useCallback(
    async (merchant: string, billTypeName: string) => {
      const results = (await getPaymentBillTypes(merchant)) ?? [];

      if (!results.isSuccessful) {
        notify(
          "Error retrieving bill types",
          results.message || "Unknown error occurred"
        );
        setBillTypes([]);
        setBillTypeOptions([]);
        setSelectedBillType(undefined);
        setSelectedBillTypeVersion(undefined);
      } else {
        setBillTypes(results.billTypes);

        if (results.billTypes) {
          setBillTypeOptions(() => [
            ...results.billTypes.map((b) => ({
              id: b.billTypeId.toString(),
              displayName: b.name,
            })),
          ]);
        }

        if (length(results.billTypes) > 1) {
          setSelectedBillType(
            findBillTypeByName(results.billTypes, billTypeName)
          );
        } else {
          setSelectedBillType(head(results.billTypes));
        }
      }

      setProcessingBillTypes(false);
    },
    []
  );

  const getSelectedBillTypeVersion = useCallback(
    async (merchant: string, billTypeId: number) => {
      setProcessingBillTypeVersions(true);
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
      setProcessingBillTypeVersions(false);
    },
    []
  );

  useEffect(() => {
    getBillTypes(
      params.merchant,
      defaultSearchParams.get("billTypeName") ?? ""
    );
  }, [getBillTypes, params.merchant, defaultSearchParams]);

  useEffect(() => {
    if (selectedBillType?.billTypeId) {
      getSelectedBillTypeVersion(params.merchant, selectedBillType.billTypeId);
    }
  }, [
    getSelectedBillTypeVersion,
    params.merchant,
    selectedBillType?.billTypeId,
  ]);

  const handleSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    const advancedSearchCriteria = e.detail as AdvancedSearchCriteria;
    const [amountMin, amountMax] = advancedSearchCriteria.amount;

    setIsOpen(false);
    setSearchParams(
      new Map<FutureDatedTransactionSearchParamKeys, string>([
        ["id", currentSearchParams.get("id") ?? ""],
        ["billTypeName", selectedBillType?.name ?? ""],
        ["id1", advancedSearchCriteria.id1],
        ["id2", advancedSearchCriteria.id2],
        ["id3", advancedSearchCriteria.id3],
        ["id4", advancedSearchCriteria.id4],
        ["accountNumber", advancedSearchCriteria.accountNumber ?? ""],
        ["payorLastName", advancedSearchCriteria.lastName],
        ["amountMin", amountMin],
        ["amountMax", amountMax],
        ["transactionDate", advancedSearchCriteria.transactionDate],
        ["searchType", SearchType.Advanced],
        ["searchTerm", ""],
        ["page", currentSearchParams.get("page") ?? "1"],
        ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
      ])
    );
  };

  const handleClearFields = () => {
    advSearchForm.current?.reset();
    replaceSearchParamsMap(
      new Map<FutureDatedTransactionSearchParamKeys, string>([
        ["searchType", SearchType.Advanced],
        ["pageSize", currentSearchParams.get("pageSize") ?? "10"],
      ])
    );
    setSelectedBillType(undefined);
    setSelectedBillTypeVersion(undefined);
  };

  return (
    <VegaModal
      animation={true}
      backdrop="static"
      open={isOpen}
      onVegaClose={() => {
        setIsOpen(false);
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Advanced Search - Future Dated Transactions"
          textSecondary="Enter fields to find existing future dated transactions."
        />
      </div>
      <VegaForm
        ref={advSearchForm}
        data-vega-form="advSearchForm"
        onVegaFormSubmit={handleSubmit}
      >
        <VegaFlex direction="col" gap="size-12" justifyContent="start">
          <VegaBox>
            <VegaButtonLink
              label="Clear all fields"
              icon="fa-regular fa-x"
              onVegaClick={() => {
                handleClearFields();
              }}
            />
          </VegaBox>
          <VegaCard padding="size-16" variant="border">
            <VegaGrid column="2-auto" gap="size-16">
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">
                  Future Dated Transaction ID
                </VegaFont>
              </VegaBox>
              <VegaInput
                id="transactionId"
                data-vega-form="transactionId"
                value={currentSearchParams.get("id") ?? ""}
                maxLength={20}
                onVegaChange={(e) => {
                  mutateSearchParamsMap("id", e.detail);
                }}
              />
              {processingBillTypes ? (
                <>
                  <InputSkeleton />
                  <InputSkeleton />
                </>
              ) : (
                <>
                  <VegaBox alignSelf="center">
                    <VegaFont variant="font-field-label-em">Bill Type</VegaFont>
                  </VegaBox>
                  {billTypeOptions && billTypeOptions.length > 0 ? (
                    <VegaInputSelect
                      id="billType"
                      data-vega-form="billType"
                      placeholder="-Select-"
                      autoValidation={true}
                      value={selectedBillType?.billTypeId.toString() ?? ""}
                      source={billTypeOptions}
                      selectType="single"
                      onVegaChange={async (e) => {
                        if (not(equals(e.detail, ""))) {
                          const billType = findBillTypeById(
                            billTypes,
                            Number(e.detail as string)
                          );

                          setSelectedBillType(billType);
                          mergeSearchParamsMap(
                            new Map<
                              FutureDatedTransactionSearchParamKeys,
                              string
                            >([
                              ["billTypeName", billType?.name ?? ""],
                              ["id1", ""],
                              ["id2", ""],
                              ["id3", ""],
                              ["id4", ""],
                            ])
                          );
                        } else {
                          setSelectedBillType(undefined);
                          setSelectedBillTypeVersion(undefined);
                        }
                      }}
                      vegaDropdownProps={{ resettable: true }}
                    />
                  ) : (
                    <div></div>
                  )}
                </>
              )}
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Last Name</VegaFont>
              </VegaBox>
              <VegaInput
                id="lastName"
                data-vega-form="lastName"
                value={currentSearchParams.get("payorLastName") ?? ""}
                maxLength={50}
                onVegaChange={(e) => {
                  mutateSearchParamsMap("payorLastName", e.detail);
                }}
              />
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">
                  Account Number
                </VegaFont>
              </VegaBox>
              <VegaInput
                id="accountNumber"
                data-vega-form="accountNumber"
                type="number"
                value={currentSearchParams.get("accountNumber") ?? ""}
                maxLength={4}
                onVegaChange={(e) => {
                  mutateSearchParamsMap("accountNumber", e.detail);
                }}
              />
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Amount</VegaFont>
              </VegaBox>
              <VegaInputRange
                id="amount"
                data-vega-form="amount"
                prefixIcon="fa-regular fa-dollar-sign"
                value={[
                  currentSearchParams.get("amountMin") ?? "",
                  currentSearchParams.get("amountMax") ?? "",
                ]}
                onVegaChange={(e) => {
                  const [min, max] = e.detail;

                  mergeSearchParamsMap(
                    new Map<FutureDatedTransactionSearchParamKeys, string>([
                      ["amountMin", min.toString()],
                      ["amountMax", max.toString()],
                    ])
                  );
                }}
              />
              {processingBillTypeVersions ? (
                <>
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                  <InputSkeleton />
                </>
              ) : (
                <>
                  {selectedBillTypeVersion?.identifier1?.label ? (
                    <VegaBox alignSelf="center">
                      <VegaFont variant="font-field-label-em">
                        {selectedBillTypeVersion.identifier1.label}
                      </VegaFont>
                    </VegaBox>
                  ) : null}
                  {selectedBillTypeVersion?.identifier1?.label ? (
                    <VegaInput
                      id="id1"
                      data-vega-form="id1"
                      value={currentSearchParams.get("id1")}
                      maxLength={50}
                      onVegaChange={(e) => {
                        mutateSearchParamsMap("id1", e.detail);
                      }}
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier2?.label ? (
                    <VegaBox alignSelf="center">
                      <VegaFont variant="font-field-label-em">
                        {selectedBillTypeVersion.identifier2.label}
                      </VegaFont>
                    </VegaBox>
                  ) : null}
                  {selectedBillTypeVersion?.identifier2?.label ? (
                    <VegaInput
                      id="id2"
                      data-vega-form="id2"
                      value={currentSearchParams.get("id2")}
                      maxLength={50}
                      onVegaChange={(e) => {
                        mutateSearchParamsMap("id2", e.detail);
                      }}
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier3?.label ? (
                    <VegaBox alignSelf="center">
                      <VegaFont variant="font-field-label-em">
                        {selectedBillTypeVersion.identifier3.label}
                      </VegaFont>
                    </VegaBox>
                  ) : null}
                  {selectedBillTypeVersion?.identifier3?.label ? (
                    <VegaInput
                      id="id3"
                      data-vega-form="id3"
                      value={currentSearchParams.get("id3") ?? ""}
                      maxLength={50}
                      onVegaChange={(e) => {
                        mutateSearchParamsMap("id3", e.detail);
                      }}
                    />
                  ) : null}
                  {selectedBillTypeVersion?.identifier4?.label ? (
                    <VegaBox alignSelf="center">
                      <VegaFont variant="font-field-label-em">
                        {selectedBillTypeVersion.identifier4.label}
                      </VegaFont>
                    </VegaBox>
                  ) : null}
                  {selectedBillTypeVersion?.identifier4?.label ? (
                    <VegaInput
                      id="id4"
                      data-vega-form="id4"
                      value={currentSearchParams.get("id4") ?? ""}
                      maxLength={50}
                      onVegaChange={(e) => {
                        mutateSearchParamsMap("id4", e.detail);
                      }}
                    />
                  ) : null}
                </>
              )}
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">
                  Date Scheduled
                </VegaFont>
              </VegaBox>
              <VegaDatePicker
                id="transactionDate"
                data-vega-form="transactionDate"
                mode="single"
                format="MM-DD-YYYY"
                clearButton={true}
                value={currentSearchParams.get("transactionDate") ?? ""}
                onVegaChange={(e) => {
                  mutateSearchParamsMap("transactionDate", e.detail as string);
                }}
              />
            </VegaGrid>
          </VegaCard>
          <VegaFlex gap="size-12" justifyContent="end">
            <VegaButton
              label="Cancel"
              variant="secondary"
              onVegaClick={() => {
                setIsOpen(false);
              }}
            />
            <VegaButton
              icon="fas fa-magnifying-glass"
              label="Search"
              type="submit"
              variant="primary"
            />
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
    </VegaModal>
  );
}
