import ManagementDashboard from "@/components/Dashboards/ManagementDashboard";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function ManagementPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  return <ManagementDashboard merchant={merchant} />;
}
