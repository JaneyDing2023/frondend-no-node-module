"use client";

import { ICustomerAccount } from "@/types/ICustomerAccount";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { VegaCard, VegaFlex, VegaFont } from "@globalpayments/vega-react";
import CustomerAccount from "./CustomerAccount";

export default function CustomerAccountGroup({
  merchantConfigurations,
  customerAccounts,
  userGroup,
  title,
  subtitle,
}: {
  merchantConfigurations: IMerchantPaymentConfiguration;
  customerAccounts: ICustomerAccount[];
  userGroup: UserGroupResponse<true>;
  title: string;
  subtitle: string;
}) {
  return customerAccounts && customerAccounts.length > 0 ? (
    <VegaCard variant="border" padding="size-32">
      <VegaFlex direction="col" gap="size-12">
        <VegaFlex direction="col">
          <VegaFont variant="font-h5" color="text-primary">
            {title}
          </VegaFont>
          <VegaFont variant="font-p2-short" color="text-secondary">
            {subtitle}
          </VegaFont>
        </VegaFlex>
        {customerAccounts.map((c) => (
          <CustomerAccount
            key={c.nickname}
            customerAccount={c}
            merchantConfigurations={merchantConfigurations}
            showPayNow={!userGroup.group.preventVirtualTerminalAccess}
          />
        ))}
      </VegaFlex>
    </VegaCard>
  ) : null;
}
