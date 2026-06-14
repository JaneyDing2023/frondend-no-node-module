import PageHeader from "@/components/Common/PageHeader";
import { StandardSearchCriteria } from "@/components/Customer/Search/CustomerSearch.types";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaForm,
  VegaInput,
  VegaSegmentControl,
} from "@globalpayments/vega-react";
import { ReactNode, useRef } from "react";

export default function UserSearchHeader({
  title,
  subTitle,
  searchInputPlaceholder,
  searchInputValue,
  showInactive,
  advancedSearchButtonSlot,
  newButtonSlot,
  userType,
  onShowInactive,
  onSubmit,
}: {
  title: string;
  subTitle: string;
  searchInputPlaceholder: string;
  searchInputValue?: string;
  showInactive?: string;
  userType: "users" | "apicredentials";
  advancedSearchButtonSlot?: ReactNode;
  newButtonSlot?: ReactNode;
  onShowInactive: (value: string) => void;
  onSubmit: (value: string) => void;
}) {
  const searchForm = useRef<HTMLVegaFormElement>(null);
  const filterToggleWidth = userType === "users" ? 345 : 480;

  return (
    <VegaFlex gap="size-24" direction="col">
      <VegaFlex
        gap="size-16"
        justifyContent="space-between"
        alignItems="center"
      >
        <PageHeader
          textPrimary={title}
          textSecondary={subTitle}
          variant="font-h5"
        />
        {newButtonSlot}
      </VegaFlex>
      <VegaCard
        backgroundColor="bg-page"
        padding={{
          top: "size-16",
          bottom: "size-16",
          left: "size-24",
          right: "size-24",
        }}
      >
        <VegaForm
          ref={searchForm}
          data-vega-form="searchform"
          onVegaFormSubmit={(e) => {
            e.preventDefault();

            onSubmit((e.detail as StandardSearchCriteria).search);
          }}
        >
          <VegaFlex gap="size-16" alignItems="center">
            <VegaBox
              style={{
                maxWidth: filterToggleWidth,
                minWidth: filterToggleWidth,
              }}
              flexGrow={1}
            >
              <VegaSegmentControl
                id="includeInactive"
                data-vega-form="includeInactive"
                block={true}
                segments={[
                  {
                    text: `Active ${userType === "users" ? "Users" : "API Credentials"}`,
                    key: "false",
                  },
                  {
                    text: `Inactive ${userType === "users" ? "Users" : "API Credentials"}`,
                    key: "true",
                  },
                ]}
                selected={showInactive}
                onVegaChange={(e) => onShowInactive(e.detail)}
              />
            </VegaBox>
            <VegaInput
              id="searchInput"
              placeholder={searchInputPlaceholder}
              data-vega-form="search"
              value={searchInputValue}
              maxLength={100}
            />
            {advancedSearchButtonSlot}
          </VegaFlex>
        </VegaForm>
      </VegaCard>
    </VegaFlex>
  );
}
