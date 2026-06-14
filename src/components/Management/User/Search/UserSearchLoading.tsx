"use client";

import SearchHeaderLoading from "@/components/SearchHeader/SearchHeaderLoading";
import UserSearchHeader from "@/components/UserSearchHeader/UserSearchHeader";
import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function UserSearchLoading({
  newButtonSlot,
}: {
  newButtonSlot?: ReactNode;
}) {
  return (
    <UserSearchHeader>
      <VegaCard padding="size-32">
        <VegaFlex gap="size-24" direction="col">
          <SearchHeaderLoading
            title="Search Users"
            subTitle="Search by username, email address, first or last name."
            newButtonSlot={newButtonSlot}
          />
          <VegaCard variant="border" style={{ overflow: "hidden" }}>
            <VegaSkeleton type="table" animated={true} />
          </VegaCard>
          <VegaFlex justifyContent="center">
            <VegaSkeleton
              animated={true}
              type="ellipse"
              height="40px"
              width="600px"
            />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
    </UserSearchHeader>
  );
}
