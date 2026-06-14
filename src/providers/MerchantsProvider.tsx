"use client";

import { UserMerchantsResponse } from "@/types/UserMerchantsResponse";
import { MerchantInfo } from "better-auth/types";
import { createContext, use } from "react";

export const MerchantsContext = createContext<MerchantInfo[]>([]);

export function MerchantsProvider({
  merchantsRequest,
  children,
}: {
  merchantsRequest: Promise<UserMerchantsResponse>;
  children: React.ReactNode | React.ReactNode[];
}) {
  const merchantsResponse = use(merchantsRequest);

  return (
    <MerchantsContext.Provider
      value={merchantsResponse.isSuccessful ? merchantsResponse.merchants : []}
    >
      {children}
    </MerchantsContext.Provider>
  );
}
