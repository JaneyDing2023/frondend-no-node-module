"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { BillTypesResponse } from "@/types/billTypes/BillTypesResponse";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import BillTypesContent from "./BillTypesContent";

export default function BillTypesPage({
  billTypeRequest,
}: {
  billTypeRequest: Promise<BillTypesResponse>;
}) {
  const billTypesResponse = use(billTypeRequest);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const navigate = () => push(`/${params.merchant}/management/billtypes`);
  return billTypesResponse.isSuccessful ? (
    <BillTypesContent billTypes={billTypesResponse.billTypes} />
  ) : (
    <ErrorCard message={billTypesResponse.message ?? ""} onClose={navigate} />
  );
}
