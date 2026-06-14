import { getMerchantBill } from "@/app/api/BillActions";
import { getMerchantBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getCurrentUserGroup } from "@/app/api/UserGroupActions";
import BillDetails from "@/components/Management/Bill/Details/BillDetails";
import { BillRoute } from "@/types/routes/BillRoute";

export default async function BillDetailsPage({
  params,
}: {
  params: Promise<BillRoute>;
}) {
  const { merchant, id } = await params;
  const billRequest = getMerchantBill(merchant, id);
  const configurationRequest = getMerchantBillConfiguration(merchant);
  const userGroupRequest = getCurrentUserGroup();

  return (
    <BillDetails
      billRequest={billRequest}
      configurationRequest={configurationRequest}
      userGroupRequest={userGroupRequest}
    />
  );
}
