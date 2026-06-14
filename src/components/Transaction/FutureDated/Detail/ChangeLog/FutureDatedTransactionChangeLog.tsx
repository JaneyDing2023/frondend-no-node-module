"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import ClockCircleIcon from "@/components/images/ClockCircleIcon";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";
import { FutureDatedTransactionHistoryResponse } from "@/types/FutureDatedTransaction.types";
import { isEmpty } from "ramda";
import FutureDatedTransactionChangeLogCard from "./FutureDatedTransactionChangeLogCard";

export default function FutureDatedTransactionChangeLog({
  response,
  onClose,
}: {
  response: FutureDatedTransactionHistoryResponse;
  onClose: VoidFunction;
}) {
  if (response.isSuccessful) {
    if (isEmpty(response.history)) {
      return (
        <EmptyStateCard
          variant="border"
          title="No change log available."
          subTitle="Currently, there are no updates available."
          icon={<ClockCircleIcon altText="Clock Circle Icon" />}
        />
      );
    } else {
      return response.history.map((h) => (
        <FutureDatedTransactionChangeLogCard key={h.id} history={h} />
      ));
    }
  } else {
    return <ErrorCard message={response.message ?? ""} onClose={onClose} />;
  }
}
