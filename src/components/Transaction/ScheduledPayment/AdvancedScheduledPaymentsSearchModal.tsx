"use client";

import { getBillTypeVersion } from "@/app/api/BillTypeActions";
import PageHeader from "@/components/Common/PageHeader";
import InputSkeleton from "@/components/Skeletons/InputSkeleton";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { BillTypeVersion } from "@/types/billTypes/BillTypeVersion";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { ScheduledPaymentSearchParamKeys } from "@/types/searchParams/ScheduledPaymentSearchParamKeys";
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
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputSelect,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, find, head, length, not, propEq } from "ramda";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdvancedSearchCriteria } from "./ScheduledPaymentSearch.types";

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const notify = (title: string, message: string) => {
  VegaNotify.open({ title, duration: 0, message, type: "error" });
};

const statusOptions: SelectSourceItem[] = [
  { id: "Active", displayName: "Active" },
  { id: "Completed", displayName: "Completed" },
  { id: "Stopped", displayName: "Stopped" },
];

export default function AdvancedScheduledPaymentsSearchModal({
  billTypes,
  searchParams,
  isOpen,
  setIsOpen,
}: {
  billTypes: IMerchantBillTypeBase[];
  searchParams: ReadonlyMap<ScheduledPaymentSearchParamKeys, string>;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const [selectedBillType, setSelectedBillType] = useState(() =>
    length(billTypes) === 1
      ? head(billTypes)
      : findBillTypeById(billTypes, Number(searchParams.get("billTypeId")))
  );
  const [selectedBillTypeVersion, setSelectedBillTypeVersion] =
    useState<BillTypeVersion>();
  const [processingBillTypeVersions, setProcessingBillTypeVersions] =
    useState(false);
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();
  const { replace } = useRouter();
  const pathname = usePathname();
  const params = useParams<MerchantRoute>();
  const advSearchForm = useRef<HTMLVegaFormElement>(null);
  const billTypeOptions = useMemo<SelectSourceItem[]>(
    () =>
      billTypes.map((b) => ({
        id: b.billTypeId.toString(),
        displayName: b.name,
      })),
    [billTypes]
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
          "Error retrieving bill type details",
          results.message || "Unknown error occurred"
        );
      }
      setProcessingBillTypeVersions(false);
    },
    []
  );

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
    const urlParams = buildUrlParams(
      new Map<ScheduledPaymentSearchParamKeys, string>([
        ["planId", advancedSearchCriteria.planId],
        ["billTypeId", selectedBillType?.billTypeId.toString() ?? ""],
        ["id1", advancedSearchCriteria.id1],
        ["id2", advancedSearchCriteria.id2],
        ["id3", advancedSearchCriteria.id3],
        ["id4", advancedSearchCriteria.id4],
        ["payorFirstName", advancedSearchCriteria.firstName],
        ["payorLastName", advancedSearchCriteria.lastName],
        ["status", advancedSearchCriteria.status],
        ["searchType", SearchType.Advanced],
        ["searchTerm", ""],
        ["pageSize", searchParams.get("pageSize") ?? "10"],
        ["nextPageToken", ""],
        ["previousPageToken", ""],
      ])
    );

    basePageParamsDispatch(urlParams);

    replace(`${pathname}?${urlParams.toString()}`);

    setIsOpen(false);
  };

  const handleClearFields = () => {
    advSearchForm.current?.reset();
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
          textPrimary="Advanced Search - Scheduled Payments"
          textSecondary="Enter fields to find existing scheduled payments."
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
                <VegaFont variant="font-field-label-em">Plan ID</VegaFont>
              </VegaBox>
              <VegaInput
                id="planId"
                data-vega-form="planId"
                value={searchParams.get("planId") ?? ""}
                maxLength={20}
              />
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Payor</VegaFont>
              </VegaBox>
              <VegaGrid column="2-auto" gap="size-8">
                <VegaInput
                  id="firstName"
                  data-vega-form="firstName"
                  placeholder="First Name"
                  value={searchParams.get("payorFirstName") ?? ""}
                  maxLength={50}
                />
                <VegaInput
                  id="lastName"
                  data-vega-form="lastName"
                  placeholder="Last Name"
                  value={searchParams.get("payorLastName") ?? ""}
                  maxLength={50}
                />
              </VegaGrid>
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Status</VegaFont>
              </VegaBox>
              <VegaInputSelect
                id="status"
                data-vega-form="status"
                placeholder="-Select-"
                autoValidation={true}
                value={searchParams.get("status") ?? ""}
                source={statusOptions}
                selectType="single"
                vegaDropdownProps={{ resettable: true }}
              />
              <VegaBox alignSelf="center">
                <VegaFont variant="font-field-label-em">Bill Type</VegaFont>
              </VegaBox>
              <VegaInputSelect
                id="billTypeId"
                data-vega-form="billTypeId"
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

                    const formData =
                      await advSearchForm.current?.getValue<AdvancedSearchCriteria>();

                    await advSearchForm.current?.reset({
                      ...formData,
                      billTypeId: e.detail,
                      id1: "",
                      id2: "",
                      id3: "",
                      id4: "",
                    });
                  } else {
                    setSelectedBillType(undefined);
                    setSelectedBillTypeVersion(undefined);
                  }
                }}
                vegaDropdownProps={{ resettable: true }}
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
                      value={searchParams.get("id1")}
                      maxLength={50}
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
                      value={searchParams.get("id2")}
                      maxLength={50}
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
                      value={searchParams.get("id3") ?? ""}
                      maxLength={50}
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
                      value={searchParams.get("id4") ?? ""}
                      maxLength={50}
                    />
                  ) : null}
                </>
              )}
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
