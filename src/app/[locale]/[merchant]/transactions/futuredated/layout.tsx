import { SearchParamProvider } from "@/providers/SearchParamProvider";

export default function FutureDatedTransactionLayoutPage({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <SearchParamProvider>
      {children}
      {modal}
    </SearchParamProvider>
  );
}
