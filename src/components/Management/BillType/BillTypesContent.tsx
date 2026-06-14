"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import { useRouter } from "@/i18n/navigation";
import { IMerchantBillTypeBase } from "@/types/billTypes/IMerchantBillTypeBase";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import {
  VegaBox,
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";

export default function BillTypesContent({
  billTypes,
}: {
  billTypes: IMerchantBillTypeBase[];
}) {
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  return (
    <VegaFlex gap="size-32" direction="col">
      <VegaBox>
        <PageHeaderWithBackButton
          textPrimary="Bill Types"
          textSecondary="Create or edit bill types your merchants offer."
          onClick={() => push(`/${params.merchant}/management`)}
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
              textPrimary="Manage Bill Types"
              textSecondary={`Select "edit" to manage configuration for bill types.`}
              variant="font-h5"
            />
          </VegaFlex>
          <VegaCard variant="border" style={{ overflow: "hidden" }}>
            <VegaTable
              id="billTypeResultsTable"
              emptyDescription="No bill types found"
            >
              <VegaTableHead>
                <VegaTableHeadRow>
                  <VegaTableHeadCell>Bill Type</VegaTableHeadCell>
                  <VegaTableHeadCell>Payment Enabled</VegaTableHeadCell>
                  <VegaTableHeadCell textAlign="center">
                    Actions
                  </VegaTableHeadCell>
                </VegaTableHeadRow>
              </VegaTableHead>
              <VegaTableBody>
                {billTypes.map((billType) => (
                  <VegaTableRow
                    rowKey={billType.billTypeId.toString()}
                    key={billType.billTypeId.toString()}
                  >
                    <VegaTableCell>{billType.name}</VegaTableCell>
                    <VegaTableCell>
                      {billType.billTypeVersion.paymentsDisabled ? "No" : "Yes"}
                    </VegaTableCell>

                    <VegaTableCell width="0">
                      <VegaFlex justifyContent="center" gap="size-4">
                        <VegaButtonCircle
                          icon="far fa-pen-to-square"
                          iconColor="text-link"
                          label="Edit"
                          variant="icon-only"
                          size="small"
                          onVegaClick={() =>
                            push(
                              `/${params.merchant}/management/billtypes/${billType.billTypeId}/edit`
                            )
                          }
                        />
                      </VegaFlex>
                    </VegaTableCell>
                  </VegaTableRow>
                ))}
              </VegaTableBody>
            </VegaTable>
          </VegaCard>
        </VegaFlex>
      </VegaCard>
    </VegaFlex>
  );
}
