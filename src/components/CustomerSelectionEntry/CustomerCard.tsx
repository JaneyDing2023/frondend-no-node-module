"use client";

import { ICustomer } from "@/types/ICustomer";

import {
  VegaBox,
  VegaCard,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
} from "@globalpayments/vega-react";
import { useMemo } from "react";

export default function CustomerCard({
  customer,
  country,
}: {
  customer: ICustomer;
  country: string;
}) {
  const fullAddress = useMemo(
    () =>
      [
        [customer.address, customer.city, customer.state, country]
          .filter((x) => x)
          .join(", "),
        customer.postal,
      ]
        .filter((x) => x)
        .join(" - "),
    [
      customer.address,
      customer.city,
      customer.state,
      customer.postal,
      customer.country,
      country,
    ]
  );

  return (
    <VegaCard variant="border" padding="size-16" backgroundColor="bg-secondary">
      <VegaFlex gap="size-24" alignItems="center">
        <VegaBox
          corners="rounded-full"
          backgroundColor="bg-accent7-primary"
          width={30}
          height={30}
          padding="size-12"
        >
          <VegaFlex alignItems="center" justifyContent="center">
            <VegaIcon
              icon="fa-solid fa-user"
              color="text-white"
              size="size-24"
            />
          </VegaFlex>
        </VegaBox>
        <VegaFlex direction="col" gap="size-8">
          <VegaFont variant="font-field-label-em">
            {customer.firstName} {customer.lastName}
          </VegaFont>
          <VegaFlex gap="size-16" alignItems="center">
            <VegaFlex gap="size-8" alignItems="center">
              <VegaIcon
                icon="fa-solid fa-envelope"
                color="text-secondary"
              ></VegaIcon>
              <VegaFont variant="font-field-label-sm" color="text-secondary">
                {customer.email || "N/A"}
              </VegaFont>
            </VegaFlex>
            <VegaBox height="size-16">
              <VegaDivider direction="vertical" />
            </VegaBox>
            <VegaFlex gap="size-8" alignItems="center">
              <VegaIcon
                icon="fa-solid fa-phone"
                color="text-secondary"
              ></VegaIcon>
              <VegaFont variant="font-field-label-sm" color="text-secondary">
                {customer.phone || customer.mobilePhone || "N/A"}
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
          <VegaFlex gap="size-8" alignItems="baseline">
            <VegaIcon
              icon="fa-solid fa-house"
              color="text-secondary"
            ></VegaIcon>
            <VegaFont variant="font-field-label-sm" color="text-secondary">
              {fullAddress || "N/A"}
            </VegaFont>
          </VegaFlex>
        </VegaFlex>
      </VegaFlex>
    </VegaCard>
  );
}
