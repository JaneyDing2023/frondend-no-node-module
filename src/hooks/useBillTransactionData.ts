import { BillDataContext } from "@/providers/BillDataProvider";
import { IBill } from "@/types/Bill.types";
import { useContext } from "react";

export function useBillTransactionData(): [
  IBill[],
  (newValue: IBill[]) => void,
] {
  const { billData, setBillData } = useContext(BillDataContext);

  return [billData, setBillData];
}
