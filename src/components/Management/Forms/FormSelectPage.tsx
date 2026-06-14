"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useRouter } from "@/i18n/navigation";
import { BillTypesResponse } from "@/types/billTypes";
import { MerchantConfigurationResult } from "@/types/configurations";
import { IMerchantPaymentPlanConfiguration } from "@/types/configurations/IMerchantPaymentPlanConfiguration";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { useParams } from "next/navigation";
import { use, useMemo } from "react";
import FormSelectContent from "./FormSelectContent";

export default function FormSelectPage({
  configRequest,
  billTypeRequest,
  userGroupRequest,
}: {
  configRequest: Promise<
    MerchantConfigurationResult<IMerchantPaymentPlanConfiguration>
  >;
  billTypeRequest: Promise<BillTypesResponse>;
  userGroupRequest: Promise<UserGroupResponse>;
}) {
  const configResponse = use(configRequest);
  const billTypeResponse = use(billTypeRequest);
  const userGroupResponse = use(userGroupRequest);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const navigate = () => push(`/${params.merchant}/management/forms`);

  const errorMessage = useMemo(() => {
    return [
      billTypeResponse.isSuccessful ? null : billTypeResponse.message,
      configResponse.isSuccessful ? null : configResponse.message,
      userGroupResponse.isSuccessful ? null : userGroupResponse.message,
    ]
      .filter((msg) => msg)
      .join(" ");
  }, [billTypeResponse, configResponse, userGroupResponse]);

  return configResponse.isSuccessful &&
    billTypeResponse.isSuccessful &&
    userGroupResponse.isSuccessful ? (
    <FormSelectContent
      merchantConfigurations={configResponse.merchantConfigValues}
      billTypes={billTypeResponse.billTypes}
      recurringPaymentDisplayName={userGroupResponse.group.recurringPaymentDisplayName.trim()}
    />
  ) : (
    <ErrorCard
      message={errorMessage ?? "An unknown error occurred"}
      onClose={navigate}
    />
  );
}
