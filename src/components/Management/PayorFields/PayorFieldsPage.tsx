"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantRequiredPayorFieldConfiguration } from "@/types/configurations/IMerchantRequiredPayorFieldConfiguration";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import PayorFieldsContent from "./PayorFieldsContent";

export default function PayorFieldsPage({
  configRequest,
}: {
  configRequest: Promise<
    MerchantConfigurationResult<IMerchantRequiredPayorFieldConfiguration>
  >;
}) {
  const configResponse = use(configRequest);

  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const navigate = () => push(`/${params.merchant}/management`);
  return configResponse.isSuccessful ? (
    <PayorFieldsContent
      merchantPayorFieldConfiguration={configResponse.merchantConfigValues}
    />
  ) : (
    <ErrorCard message={configResponse.message ?? ""} onClose={navigate} />
  );
}
