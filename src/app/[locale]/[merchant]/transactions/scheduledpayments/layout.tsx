import { SearchParamProvider } from "@/providers/SearchParamProvider";

export default function ScheduledPaymentsLayoutPage({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SearchParamProvider>{children}</SearchParamProvider>;
}
