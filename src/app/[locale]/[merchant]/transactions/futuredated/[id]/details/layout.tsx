"use client";

import ContentPage from "@/components/Common/ContentPage/ContentPage";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { useParams } from "next/navigation";

export default function FutureDatedTransactionDetailsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { merchant } = useParams<TransactionRoute>();
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();

  return (
    <ContentPage
      header="View Future Dated Payment"
      subHeader="View a future dated payment and take actions."
      onBackClick={() =>
        push(
          `/${merchant}/transactions/futuredated?${basePageSearchParams.toString()}`
        )
      }
      buttonToolTip="Return to Search page."
    >
      {children}
    </ContentPage>
  );
}
