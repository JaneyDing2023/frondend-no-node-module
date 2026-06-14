import { getActiveBillTypes } from "@/app/api/BillTypeActions";
import BillTypesPage from "@/components/Management/BillType/BillTypesPage";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function ManageBillTypesPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const billTypesRequest = getActiveBillTypes(merchant);

  return <BillTypesPage billTypeRequest={billTypesRequest} />;
}
