"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { BillTypePaymentsDisabledMessagesResponse } from "@/types/billTypes/BillTypeVersionLanguagesResponse";
import { BillTypeRoute } from "@/types/routes/BillTypeRoutes";
import { useParams } from "next/navigation";
import { use } from "react";
import BillTypeEditContent from "./BillTypeEditContent";

export default function BillTypeEditPage({
  request,
}: {
  request: Promise<BillTypePaymentsDisabledMessagesResponse>;
}) {
  const response = use(request);
  const params = useParams<BillTypeRoute>();
  const { push } = useRouter();

  if (response.isSuccessful) {
    return (
      <BillTypeEditContent
        billTypeId={response.billTypeId}
        billTypeName={response.billTypeName}
        paymentsDisabled={response.paymentsDisabled}
        paymentsDisabledMessages={response.paymentsDisabledMessages}
      />
    );
  } else {
    return (
      <ErrorCard
        message={response.message ?? "An unknown error occurred"}
        onClose={() => {
          push(`/${params.merchant}/management/billtypes`);
        }}
      />
    );
  }
}
