"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaBox } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerDetailsContent from "./CustomerDetailsContent";

export default function CustomerDetails({
  request,
}: {
  request: Promise<GetCustomerResponse>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<CustomerRoute>();
  const navigate = () =>
    push(`/${params.merchant}/customers?${basePageSearchParams.toString()}`);

  return response.isSuccessful ? (
    <CustomerDetailsContent
      customer={response.customer}
      headerSlotRender={(children) => (
        <VegaBox margin={{ bottom: "size-12" }}>{children}</VegaBox>
      )}
      onCancel={navigate}
    />
  ) : (
    <ErrorCard message={response.message ?? ""} onClose={navigate} />
  );
}
