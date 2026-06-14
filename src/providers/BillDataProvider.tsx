"use client";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { IBill } from "@/types/Bill.types";
import { createContext } from "react";

type BillDataContextType = {
  billData: IBill[];
  setBillData: (newValue: IBill[]) => void;
};

export const BillDataContext = createContext<BillDataContextType>(
  null as unknown as BillDataContextType
);

export default function BillDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [billData, setBillData] = useSessionStorage<IBill[]>(
    SessionStorageKey.BillData,
    []
  );

  return (
    <BillDataContext.Provider value={{ billData, setBillData }}>
      {children}
    </BillDataContext.Provider>
  );
}
