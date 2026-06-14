"use client";

import SearchHeaderLoading from "@/components/SearchHeader/SearchHeaderLoading";
import UserSearchHeader from "@/components/UserSearchHeader/UserSearchHeader";
import VegaSkeletonWrapper from "@/components/Wrappers/VegaSkeletonWrapper/VegaSkeletonWrapper";
import { VegaCard, VegaFlex, VegaSkeleton } from "@globalpayments/vega-react";

export default function ApiCredentialSearchLoading() {
  return (
    <UserSearchHeader>
      <VegaCard padding="size-32">
        <VegaFlex gap="size-24" direction="col">
          <SearchHeaderLoading
            title="Search Credentials"
            subTitle="Search by username or email address."
            newButtonSlot={
              <VegaSkeletonWrapper
                animated={true}
                type="ellipse"
                height="40px"
                width="145px"
              />
            }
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
