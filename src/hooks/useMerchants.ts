import { MerchantsContext } from "@/providers/MerchantsProvider";
import { useContext } from "react";

export function useMerchants() {
  return useContext(MerchantsContext);
}
