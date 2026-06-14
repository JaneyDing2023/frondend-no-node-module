import BillDataProvider from "@/providers/BillDataProvider";
import { SearchParamProvider } from "@/providers/SearchParamProvider";

export default function TransactionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SearchParamProvider>
      <BillDataProvider>{children}</BillDataProvider>
    </SearchParamProvider>
  );
}
