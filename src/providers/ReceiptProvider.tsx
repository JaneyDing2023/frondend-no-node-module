import { useState } from "react";
import { ReceiptResponse } from "@/types/ReceiptResponse";
import { ReceiptContext } from "@/contexts/ReceiptContext";

export default function ReceiptProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [receipt, setReceipt] = useState<ReceiptResponse | null>(null);

  return (
    <ReceiptContext.Provider value={{ receipt, setReceipt }}>
      {children}
    </ReceiptContext.Provider>
  );
}
