import {
  VegaCard,
  VegaFlex,
  VegaForm,
  VegaInput,
} from "@globalpayments/vega-react";
import { ReactNode, useRef } from "react";
import PageHeader from "../Common/PageHeader";
import { StandardSearchCriteria } from "../Customer/Search/CustomerSearch.types";

export default function SearchHeader({
  title,
  subTitle,
  searchInputPlaceholder,
  searchInputValue,
  advancedSearchButtonSlot,
  newButtonSlot,
  onSubmit,
}: {
  title: string;
  subTitle: string;
  searchInputPlaceholder: string;
  searchInputValue?: string;
  advancedSearchButtonSlot?: ReactNode;
  newButtonSlot?: ReactNode;
  onSubmit: (value: string) => void;
}) {
  const searchForm = useRef<HTMLVegaFormElement>(null);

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
      <VegaFlex gap="size-16" direction="col">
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
    </VegaFlex>
  );
}
