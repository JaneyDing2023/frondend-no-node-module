"use client";

import SearchCircleIcon from "@/components/images/SearchCircleIcon";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";

export default function EmptySearchResultsCard() {
  return (
    <EmptyStateCard
      title="No results found."
      subTitle="Refine your search using our Advanced Search, or try again."
      icon={<SearchCircleIcon />}
      variant="border"
    />
  );
}
