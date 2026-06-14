import { createContext } from "react";
import { ReceiptResponse } from "@/types/ReceiptResponse";

type ReceiptContextType = {
  receipt: ReceiptResponse | null;
  setReceipt: React.Dispatch<React.SetStateAction<ReceiptResponse | null>>;
};

export const ReceiptContext = createContext<ReceiptContextType>(
  null as unknown as ReceiptContextType
);
