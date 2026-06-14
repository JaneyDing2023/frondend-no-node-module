"use client";

import BillSearchResultsLayout from "@/components/Common/BillSearchResultsLayout/BillSearchResultsLayout";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { BillSearchResponse } from "@/types/BillSearchResponse";
import { IMerchantBillConfiguration } from "@/types/configurations/IMerchantBillConfiguration";
import { BillSearchParamKeys } from "@/types/searchParams/BillSearchParamKeys";
import { useEffect } from "react";
import MultiBillLookup from "./MultiBillLookup";
import SingleBillLookup from "./SingleBillLookup";

export default function TransactionBillSearchResults({
  searchParams,
  searchRequest,
  configurations,
}: {
  searchParams: ReadonlyMap<BillSearchParamKeys, string>;
  searchRequest: Promise<BillSearchResponse>;
  configurations: IMerchantBillConfiguration;
}) {
  const [, setBillData] = useBillTransactionData();

  useEffect(() => {
    if (!configurations.multipleBillPaymentsAllowed) {
      setBillData([]);
    }
  }, [configurations.multipleBillPaymentsAllowed, setBillData]);

  return (
    <BillSearchResultsLayout
      searchParams={searchParams}
      searchRequest={searchRequest}
    >
      {(items) =>
        configurations.multipleBillPaymentsAllowed ? (
          <MultiBillLookup bills={items} />
        ) : (
          <SingleBillLookup
            bills={items}
            maxPaymentAmount={configurations.maxPaymentAmount}
            minPaymentAmount={configurations.minPaymentAmount}
            canEditAmount={configurations.allowBillAmountToBeEdited}
          />
        )
      }
    </BillSearchResultsLayout>
  );
}
