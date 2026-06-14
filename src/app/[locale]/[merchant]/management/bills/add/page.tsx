import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import CreateNewBillPage from "@/components/Management/Bill/Add/CreateNewBillPage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function BillAddPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const merchantConfigurationRequest =
    getRequiredPayorFieldConfigurations(merchant);

  return (
    <CreateNewBillPage
      merchantConfigurationRequest={merchantConfigurationRequest}
    />
  );
}
