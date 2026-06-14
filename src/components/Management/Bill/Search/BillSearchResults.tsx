"use client";

import BillCard from "@/components/BillCard/BillCard";
import BillSearchResultsLayout from "@/components/Common/BillSearchResultsLayout/BillSearchResultsLayout";
import BillDetailButtonCircle from "@/components/ManageBills/BillDetailButtonCircle";
import { useRouter } from "@/i18n/navigation";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { useParams } from "next/navigation";

export default function BillSearchResults({
  searchParams,
  searchRequest,
}: {
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  searchRequest: Promise<BillSearchResponse>;
}) {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();

  return (
    <BillSearchResultsLayout
      searchParams={searchParams}
      searchRequest={searchRequest}
    >
      {(items) =>
        items.map((bill) => (
          <BillCard
            bill={bill}
            key={bill.billId}
            actionsSlot={
              <BillDetailButtonCircle
                onClick={() =>
                  push(
                    `/${params.merchant}/management/bills/${bill.billId}/details`
                  )
                }
              />
            }
          />
        ))
      }
    </BillSearchResultsLayout>
  );
}
