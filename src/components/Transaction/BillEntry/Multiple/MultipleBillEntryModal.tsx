"use client";

import VegaModalWrapper from "@/components/Wrappers/VegaModalWrapper/VegaModalWrapper";
import { useBillTransactionData } from "@/hooks/useBillTransactionData";
import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { useParams } from "next/navigation";
import MultipleBillEntryContent from "./MultipleBillEntryContent";

export default function MultipleBillEntryModal() {
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const [billData] = useBillTransactionData();

  if (billData.length > 0) {
    push(`/${params.merchant}/transactions/bills`);
  } else {
    return (
      <VegaModalWrapper
        showCloseButton={true}
        onClose={() => {
          push(`/${params.merchant}/transactions`);
        }}
        contentSlot={(onCancel: VoidFunction, onFinish: VoidFunction) => (
          <MultipleBillEntryContent
            onCancel={onCancel}
            onDone={() => {
              onFinish();
              push(`/${params.merchant}/transactions/bills`);
            }}
          />
        )}
      />
    );
  }
}
