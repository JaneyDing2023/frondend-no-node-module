"use client";

import { useRouter } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaBox, VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { ReactNode } from "react";
import PageHeaderWithBackButton from "../Common/PageHeaderWithBackButton";

export default function UserSearchHeader({
  children,
}: {
  children: ReactNode | ReactNode[];
}) {
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  return (
    <VegaFlex direction="col" gap="size-32">
      <VegaBox>
        <PageHeaderWithBackButton
          textPrimary="Users"
          textSecondary="Find and manage user information and claims."
          onClick={() => push(`/${params.merchant}/management`)}
        />
      </VegaBox>
      {children}
    </VegaFlex>
  );
}
