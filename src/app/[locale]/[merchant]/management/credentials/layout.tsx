import { SearchParamProvider } from "@/providers/SearchParamProvider";

export default function CredentialsLayoutPage({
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
