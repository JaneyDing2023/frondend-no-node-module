"use client";

import { ICustomer } from "@/types/ICustomer";
import { VegaFlex, VegaGrid } from "@globalpayments/vega-react";
import CardDetail from "../Common/CardDetail";
import PageCard from "../Page/PageCard";

export default function CustomerDisplay({
  customer,
  country,
}: {
  customer?: ICustomer;
  country: string;
}) {
  return (
    <VegaFlex gap="size-20" direction="col">
      <PageCard variant="border" header="Personal Information">
        <VegaGrid column={3} row={1} gap="size-16">
          <CardDetail
            textPrimary="First Name"
            textSecondary={customer?.firstName || "N/A"}
          />
          <CardDetail
            textPrimary="Middle Name"
            textSecondary={customer?.middleName || "N/A"}
          />
          <CardDetail
            textPrimary="Last Name"
            textSecondary={customer?.lastName || "N/A"}
          />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Address and Location">
        <CardDetail
          textPrimary="Address"
          textSecondary={customer?.address || "-"}
        />
        <VegaGrid column={3} row={1} gap="size-16">
          <CardDetail
            textPrimary="City and State"
            textSecondary={
              [customer?.city, customer?.state].filter((x) => x).join(", ") ||
              "N/A"
            }
          />
          <CardDetail textPrimary="Country" textSecondary={country} />
          <CardDetail
            textPrimary="Postal Code"
            textSecondary={customer?.postal || "N/A"}
          />
        </VegaGrid>
      </PageCard>
      <PageCard variant="border" header="Contact Information">
        <VegaGrid column={3} row={1} gap="size-16">
          <CardDetail
            textPrimary="Email Address"
            textSecondary={customer?.email || "N/A"}
          />
          <CardDetail
            textPrimary="Mobile Phone Number"
            textSecondary={customer?.mobilePhone || "N/A"}
            icon="fas fa-phone"
          />
          <CardDetail
            textPrimary="Alternate Phone Number"
            textSecondary={customer?.phone || "N/A"}
            icon="fas fa-phone"
          />
        </VegaGrid>
      </PageCard>
    </VegaFlex>
  );
}
