import { getBillTypePaymentsDisabledMessages } from "@/app/api/BillTypeActions";
import BillTypeEditPage from "@/components/Management/BillType/Edit/BillTypeEditPage";
import { BillTypeRoute } from "@/types/routes/BillTypeRoutes";

export default async function EditBillTypePageRoute({
  params,
}: {
  params: Promise<BillTypeRoute>;
}) {
  const { merchant, id } = await params;
  const request = getBillTypePaymentsDisabledMessages(merchant, id);

  return <BillTypeEditPage request={request} />;
}
