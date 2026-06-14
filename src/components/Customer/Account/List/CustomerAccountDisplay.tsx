"use client";

import PageHeader from "@/components/Common/PageHeader";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";
import CardCircleIcon from "@/components/images/CardCircleIcon";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import {
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaFlex,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { all, equals, isEmpty, not } from "ramda";
import { ReactNode } from "react";
import CustomerAccountGroup from "./CustomerAccountGroup";

export default function CustomerAccountDisplay({
  customer,
  achAccounts,
  creditAccounts,
  debitAccounts,
  configurations,
  userGroup,
  headerSlot,
  onClose,
}: {
  customer?: ICustomer;
  achAccounts: ICustomerAccount[];
  creditAccounts: ICustomerAccount[];
  debitAccounts: ICustomerAccount[];
  configurations: IMerchantPaymentConfiguration;
  userGroup: UserGroupResponse<true>;
  headerSlot?: (children: ReactNode) => ReactNode;
  onClose: VoidFunction;
}) {
  const params = useParams<CustomerRoute>();
  const { push } = useRouter();

  const handleAddClicked = (key: string) => {
    if (equals("manual", key)) {
      push(
        `/${params.merchant}/customers/${customer?.customerId}/accounts/add`
      );
    } else if (equals("swipe", key)) {
      push(
        `/${params.merchant}/customers/${customer?.customerId}/accounts/swipe`
      );
    }
  };

  return (
    <>
      {headerSlot
        ? headerSlot(
            <PageHeader
              textPrimary={`${customer?.firstName} ${customer?.lastName}'s Payment Methods`}
              textSecondary="Edit, delete payment methods, or indicate customer's primary payment method."
            />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        <VegaFlex direction="col" gap="size-32">
          {not(isEmpty(creditAccounts)) ? (
            <CustomerAccountGroup
              title="Credit Cards"
              subtitle="Below is a list of the customer's credit card payment methods."
              customerAccounts={creditAccounts}
              merchantConfigurations={configurations}
              userGroup={userGroup}
            ></CustomerAccountGroup>
          ) : null}
          {not(isEmpty(debitAccounts)) ? (
            <CustomerAccountGroup
              title="Debit Cards"
              subtitle="Below is a list of the customer's debit card payment methods."
              customerAccounts={debitAccounts}
              merchantConfigurations={configurations}
              userGroup={userGroup}
            ></CustomerAccountGroup>
          ) : null}
          {not(isEmpty(achAccounts)) ? (
            <CustomerAccountGroup
              title="ACH"
              subtitle="Below is a list of the customer's ACH account payment methods."
              customerAccounts={achAccounts}
              merchantConfigurations={configurations}
              userGroup={userGroup}
            ></CustomerAccountGroup>
          ) : null}
          {all(isEmpty, [creditAccounts, debitAccounts, achAccounts]) ? (
            <EmptyStateCard
              title="No payment methods added."
              subTitle='Select "New payment method" to add a payment method for this customer.'
              variant="border"
              icon={<CardCircleIcon altText={"Card Circle Icon"} />}
            />
          ) : null}
        </VegaFlex>
        <VegaFlex gap="size-12" direction="row" justifyContent="end">
          <VegaButton
            variant="secondary"
            label="Close"
            onVegaClick={onClose}
            type="button"
          ></VegaButton>
          <VegaButtonGroup
            onVegaClick={(e) => handleAddClicked(e.detail)}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="addPaymentMethod"
              label="New Payment Method"
              icon="fa-solid fa-plus"
              dropdownProps={{
                matchTargetWidth: true,
                trigger: "click",
              }}
              dropdownSource={[
                {
                  key: "manual",
                  label: "Manually Add",
                  prefixIcon: "fa-regular fa-pen",
                },
                {
                  key: "swipe",
                  label: "Add via Card Swipe",
                  prefixIcon: "fa-regular fa-credit-card",
                },
              ]}
            />
          </VegaButtonGroup>
        </VegaFlex>
      </VegaFlex>
    </>
  );
}
