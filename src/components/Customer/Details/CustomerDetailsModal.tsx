"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { GetCustomerResponse } from "@/types/CustomerResponse";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { useParams } from "next/navigation";
import { use } from "react";
import CustomerDetailsContent from "./CustomerDetailsContent";

export default function CustomerDetailsModal({
  request,
}: {
  request: Promise<GetCustomerResponse>;
}) {
  const response = use(request);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<CustomerRoute>();

  return (
    <VegaModalWrapper
      onClose={() => {
        push(
          `/${params.merchant}/customers?${basePageSearchParams.toString()}`
        );
      }}
      contentSlot={(onCancel: VoidFunction) =>
        response.isSuccessful ? (
          <CustomerDetailsContent
            customer={response.customer}
            headerSlotRender={(children) => (
              <div slot="modal-title">{children}</div>
            )}
            onCancel={onCancel}
          />
        ) : (
          <ErrorCard message={response.message ?? ""} onClose={onCancel} />
        )
      }
    />
  );
}
