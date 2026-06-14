"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import ReceiptTextContent from "./ReceiptTextContent";

export default function ReceiptText({
  request,
}: {
  request: Promise<MerchantConfigurationResult<{ receiptText: string }>>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const navigate = () => push(`/${params.merchant}/management`);

  return response.isSuccessful ? (
    <ReceiptTextContent
      receiptText={response.merchantConfigValues.receiptText}
    />
  ) : (
    <ErrorCard message={response.message ?? ""} onClose={navigate} />
  );
}
