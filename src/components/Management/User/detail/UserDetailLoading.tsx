"use client";

import {
  VegaBox,
  VegaCard,
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
  VegaSkeleton,
} from "@globalpayments/vega-react";

export default function UserDetailsLoading() {
  return (
    <VegaFlex direction="col" gap="size-20">
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-16">
          <VegaFont variant="font-h5">User Information</VegaFont>
          <VegaFlex
            direction="col"
            alignItems="stretch"
            justifyContent="start"
            gap="size-16"
          >
            <VegaFlex
              direction="col"
              alignItems="stretch"
              justifyContent="start"
              gap="size-4"
            >
              <VegaFlex
                direction="row"
                alignItems="center"
                justifyContent="start"
                gap="size-12"
              >
                <VegaFlex
                  direction="row"
                  alignItems="center"
                  justifyContent="start"
                  gap="size-8"
                >
                  <VegaIcon
                    size="size-24"
                    icon="far fa-user"
                    color="text-sidebar-link-hover"
                  />
                  <VegaSkeleton
                    animated={true}
                    type="ellipse"
                    width="150px"
                    height="18px"
                  />
                </VegaFlex>
                <VegaSkeleton
                  animated={true}
                  type="ellipse"
                  width="60px"
                  height="18px"
                />
              </VegaFlex>

              <VegaBox
                padding={{
                  top: "0",
                  right: "0",
                  bottom: "0",
                  left: "size-32",
                }}
                corners="rounded-none"
              >
                <VegaSkeleton
                  animated={true}
                  type="ellipse"
                  width="120px"
                  height="14px"
                />
              </VegaBox>
            </VegaFlex>

            <VegaFlex
              direction="row"
              alignItems="center"
              justifyContent="start"
              gap="size-8"
            >
              <VegaIcon
                size="size-24"
                icon="far fa-envelope"
                color="text-sidebar-link-hover"
              />
              <VegaSkeleton
                animated={true}
                type="ellipse"
                width="200px"
                height="18px"
              />
            </VegaFlex>
          </VegaFlex>
          <VegaDivider />
          <VegaFlex direction="col" gap="size-8">
            <VegaFont variant="font-field-label-em">Merchants</VegaFont>
            <VegaSkeleton
              animated={true}
              type="ellipse"
              width="90%"
              height="18px"
            />
          </VegaFlex>
          <VegaDivider />
          <VegaFlex direction="col" gap="size-8">
            <VegaFont variant="font-field-label-em">Claims</VegaFont>
            <VegaSkeleton
              animated={true}
              type="ellipse"
              width="80%"
              height="18px"
            />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
      <VegaFlex
        direction="row"
        justifyContent="end"
        alignItems="center"
        gap="size-12"
      >
        <VegaSkeleton
          animated={true}
          type="ellipse"
          height="40px"
          width="106px"
        />
        <VegaSkeleton
          animated={true}
          type="ellipse"
          height="40px"
          width="195px"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
