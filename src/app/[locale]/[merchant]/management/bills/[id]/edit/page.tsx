import { getMerchantBill } from "@/app/api/BillActions";
import { getRequiredPayorFieldConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import EditBillPage from "@/components/Management/Bill/Edit/EditBillPage";
import { BillRoute } from "@/types/routes/BillRoute";

export default async function BillEdit({
  params,
}: {
  params: Promise<BillRoute>;
}) {
  const { merchant, id } = await params;
  const billRequest = getMerchantBill(merchant, id);
  const configurationRequest = getRequiredPayorFieldConfigurations(merchant);

  return (
    <EditBillPage
      billRequest={billRequest}
      configurationRequest={configurationRequest}
    />
  );
}
