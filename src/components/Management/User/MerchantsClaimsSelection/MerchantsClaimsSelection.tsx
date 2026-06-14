"use client";

import PageCard from "@/components/Page/PageCard";
import useClaims from "@/hooks/useClaims";
import { useMerchants } from "@/hooks/useMerchants";
import { mapWordsToClaim } from "@/mappers/mapWordsToClaim";
import { UserCreateEdit } from "@/types/User.types";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaGrid,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { useRef } from "react";

export default function MerchantsClaimsSelection({
  header,
  user,
  onSubmit,
  actionsSlot,
}: {
  header: string;
  user: UserCreateEdit;
  onSubmit: (user: Partial<UserCreateEdit>) => void;
  actionsSlot: React.ReactNode;
}) {
  const [claimTypeNames] = useClaims();
  const userMerchants = useMerchants();
  const claimsFormRef = useRef<HTMLVegaFormElement>(null);

  return (
    <VegaForm
      ref={claimsFormRef}
      data-vega-form="merchant-claims-form"
      disableBlurValidation={true}
      onVegaFormSubmit={(e) => {
        e.preventDefault();
        onSubmit(e.detail as Partial<UserCreateEdit>);
      }}
    >
      <VegaFlex gap="size-20" direction="col">
        <PageCard variant="border" header={header} headerVariant="font-h5">
          <VegaGrid column={2} gap="size-16">
            <VegaFlex direction="col" gap="size-8">
              <VegaBox>
                <VegaFont color="text-primary" variant="font-field-label">
                  Merchants
                </VegaFont>
                &nbsp;<VegaFont color="text-error">*</VegaFont>
              </VegaBox>
              <VegaCard padding="size-16" variant="border">
                <VegaFlex direction="col" gap="size-16">
                  <VegaSelectionTileGroup
                    id="merchantSelection"
                    data-vega-form="assignedMerchantIds"
                    required={true}
                    selectType="checkbox"
                    style={{
                      maxHeight: "600px",
                      overflow: "auto",
                      width: "100%",
                    }}
                    value={user.assignedMerchantIds || []}
                  >
                    {userMerchants.map((m) => (
                      <VegaSelectionTile
                        id={m.name}
                        key={m.name}
                        title={m.friendlyName}
                        value={m.id}
                      ></VegaSelectionTile>
                    ))}
                  </VegaSelectionTileGroup>
                </VegaFlex>
              </VegaCard>
            </VegaFlex>
            <VegaFlex direction="col" gap="size-8">
              <VegaFont color="text-primary" variant="font-field-label">
                Claims
              </VegaFont>
              <VegaCard padding="size-16" variant="border">
                <VegaFlex direction="col" gap="size-16">
                  <VegaSelectionTileGroup
                    id="claimSelection"
                    data-vega-form="claims"
                    selectType="checkbox"
                    value={user.claims || []}
                  >
                    {claimTypeNames?.map((c: string) => (
                      <VegaSelectionTile
                        id={c}
                        key={c}
                        title={c}
                        value={mapWordsToClaim(c) ?? "Unknown"}
                      ></VegaSelectionTile>
                    ))}
                  </VegaSelectionTileGroup>
                </VegaFlex>
              </VegaCard>
            </VegaFlex>
          </VegaGrid>
        </PageCard>
        {actionsSlot}
      </VegaFlex>
    </VegaForm>
  );
}
