import { SearchParamProvider } from "@/providers/SearchParamProvider";

export default function UsersLayoutPage({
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
