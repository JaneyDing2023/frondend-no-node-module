"use client";

import PageHeader from "@/components/Common/PageHeader";
import useCountryNames from "@/hooks/useCountryNames";
import { useRouter } from "@/i18n/navigation";
import { ICustomer } from "@/types/ICustomer";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import {
  VegaButton,
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaFlex,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode, useState } from "react";
import CustomerDisplay from "../CustomerDisplay";

export default function CustomerDetailsContent({
  customer,
  headerSlotRender,
  onCancel,
}: {
  customer: ICustomer;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onCancel: VoidFunction;
}) {
  const [, , getCountryName] = useCountryNames();
  const [country] = useState<string>(() =>
    getCountryName(customer.country || "N/A")
  );
  const { push } = useRouter();
  const params = useParams<CustomerRoute>();

  const handleAddClicked = (key: string) => {
    if (equals("editCustomer", key)) {
      push(`/${params.merchant}/customers/${params.id}/edit`);
    } else if (equals("deleteCustomer", key)) {
      push(`/${params.merchant}/customers/${params.id}/delete`);
    } else if (equals("paymentMethods", key)) {
      push(`/${params.merchant}/customers/${params.id}/accounts`);
    }
  };

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader
              textPrimary={`${customer.firstName || ""} ${
                customer.lastName || ""
              } Detail Summary`}
              textSecondary={`View ${
                customer.firstName || ""
              }'s customer summary below.`}
            />
          )
        : null}
      <VegaFlex direction="col" gap="size-20">
        <CustomerDisplay customer={customer} country={country} />
        <VegaFlex justifyContent="end" gap="size-12">
          <VegaButton
            label="Close"
            variant="secondary"
            onVegaClick={onCancel}
          />
          <VegaButtonGroup
            id="customerActions"
            onVegaClick={(e) => handleAddClicked(e.detail)}
            iconAlign="left"
          >
            <VegaButtonGroupItem
              itemKey="editCustomer"
              label="Edit Customer"
              icon="far fa-pen-to-square"
            />
            <VegaButtonGroupItem
              itemKey="otherActions"
              icon="fa-solid fa-chevron-down"
              dropdownProps={{
                trigger: "click",
              }}
              dropdownSource={[
                {
                  key: "deleteCustomer",
                  label: "Delete Customer",
                  prefixIcon: "fa-regular fa-trash-xmark",
                  danger: true,
                },
                {
                  key: "paymentMethods",
                  label: "Payment Methods",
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
