import TransactionDashboard from "@/components/Dashboards/TransactionDashboard";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function TransactionsPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  return <TransactionDashboard merchant={merchant} />;
}
