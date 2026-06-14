"use client";

import EmptySearchResultsCard from "@/components/Common/EmptySearchResultsCard/EmptySearchResultsCard";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { buildUrlParams } from "@/extensions/UrlParamsExtensions";
import { useBasePageSearchParamsDispatch } from "@/hooks/useBasePageSearchParam";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CustomerSearchResponse } from "@/types/CustomerResponse";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { CustomerSearchParamKeys } from "@/types/searchParams/CustomerSearchParamKeys";
import {
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaPagination,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { VegaPaginationCustomEvent } from "@globalpayments/vega/dist/types/components";
import { useParams } from "next/navigation";
import { isEmpty } from "ramda";
import { use } from "react";

export default function CustomerSearchResults({
  searchParams,
  request,
}: {
  searchParams: ReadonlyMap<CustomerSearchParamKeys, string>;
  request: Promise<CustomerSearchResponse>;
}) {
  const response = use(request);
  const { push, replace } = useRouter();
  const params = useParams<MerchantRoute>();
  const pathname = usePathname();
  const basePageParamsDispatch = useBasePageSearchParamsDispatch();

  const onPageNumberChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== searchParams.get("page")) {
      const urlParams = buildUrlParams(
        new Map([...searchParams, ["page", e.detail.toString()]])
      );
      basePageParamsDispatch(urlParams);

      replace(`${pathname}?${urlParams.toString()}`);
    }
  };

  const onPageSizeChanged = (e: VegaPaginationCustomEvent<number>) => {
    if (e.detail.toString() !== searchParams.get("pageSize")) {
      const urlParams = buildUrlParams(
        new Map([...searchParams, ["pageSize", e.detail.toString()]])
      );
      basePageParamsDispatch(urlParams);

      replace(`${pathname}?${urlParams.toString()}`);
    }
  };

  if (response.isSuccessful) {
    if (isEmpty(response.items)) {
      return <EmptySearchResultsCard />;
    } else {
      return (
        <>
          <VegaCard variant="border" style={{ overflow: "hidden" }}>
            <VegaTable
              id="customerSearchResultsTable"
              emptyDescription="No customer records found"
            >
              <VegaTableHead>
                <VegaTableHeadRow>
                  <VegaTableHeadCell>Name</VegaTableHeadCell>
                  <VegaTableHeadCell>Email</VegaTableHeadCell>
                  <VegaTableHeadCell>Phone Number</VegaTableHeadCell>
                  <VegaTableHeadCell>Customer Id</VegaTableHeadCell>
                  <VegaTableHeadCell textAlign="center">
                    Actions
                  </VegaTableHeadCell>
                </VegaTableHeadRow>
              </VegaTableHead>
              <VegaTableBody>
                {response.items.map((c) => (
                  <VegaTableRow rowKey={c.id.toString()} key={c.id}>
                    <VegaTableCell>
                      {c.lastName}, {c.firstName}
                    </VegaTableCell>
                    <VegaTableCell>{c.emailAddress}</VegaTableCell>
                    <VegaTableCell>{c.phoneNumber}</VegaTableCell>
                    <VegaTableCell>{c.merchantCustomerId}</VegaTableCell>
                    <VegaTableCell width="0">
                      <VegaFlex justifyContent="center" gap="size-4">
                        <VegaButtonCircle
                          id={`Cust_Info_${c.id}`}
                          icon="fa-regular fa-circle-info"
                          iconColor="text-link"
                          label={`Details for ${c.lastName}, ${c.firstName}`}
                          onVegaClick={() =>
                            push(
                              `/${params.merchant}/customers/${c.id}/details`
                            )
                          }
                          tooltip={{ disableInteractive: true }}
                          variant="icon-only"
                          size="small"
                        />
                        {
                          /*not implemented yet, but don't want to display to the user at this time*/ false ? (
                            <VegaButtonCircle
                              icon="fa-regular fa-history"
                              iconColor="text-link"
                              label={`Transactions for ${c.lastName}, ${c.firstName}`}
                              onVegaClick={() =>
                                push(
                                  `/${params.merchant}/customers/${c.id}/transactions`
                                )
                              }
                              tooltip={{ disableInteractive: true }}
                              variant="icon-only"
                              size="small"
                            />
                          ) : null
                        }
                        {
                          /*not implemented yet, but don't want to display to the user at this time*/ false ? (
                            <VegaButtonCircle
                              icon="fa-regular fa-file-invoice-dollar"
                              iconColor="text-link"
                              label={`Bills for ${c.lastName}, ${c.firstName}`}
                              onVegaClick={() =>
                                push(
                                  `/${params.merchant}/customers/${c.id}/bills`
                                )
                              }
                              tooltip={{ disableInteractive: true }}
                              variant="icon-only"
                              size="small"
                            />
                          ) : null
                        }
                        <VegaButtonCircle
                          id={`Payment_Methods_CardIcon_${c.id}`}
                          icon="fa-regular fa-credit-card"
                          iconColor="text-link"
                          label={`Payment Methods for ${c.lastName}, ${c.firstName}`}
                          onVegaClick={() =>
                            push(
                              `/${params.merchant}/customers/${c.id}/accounts`
                            )
                          }
                          tooltip={{ disableInteractive: true }}
                          variant="icon-only"
                          size="small"
                        />
                      </VegaFlex>
                    </VegaTableCell>
                  </VegaTableRow>
                ))}
              </VegaTableBody>
            </VegaTable>
          </VegaCard>
          <VegaFlex gap="size-16" alignItems="center" justifyContent="center">
            <VegaPagination
              id="customerSearchResultsPagination"
              current={Number(searchParams.get("page")) || 1}
              total={response?.totalCount || 0}
              extensions={[
                ["currentPageLabel", "pageSelector", "pageSizeSelector"],
              ]}
              onVegaChange={onPageNumberChanged}
              onVegaPageSizeChange={onPageSizeChanged}
              pageSize={Number(searchParams.get("pageSize")) || 10}
            />
          </VegaFlex>
        </>
      );
    }
  } else {
    return (
      <ErrorCard message={response.message || "Error retrieving customers."} />
    );
  }
}
