import { getCustomer } from "@/app/api/CustomerActions";
import CustomerDeleteModal from "@/components/Customer/Delete/CustomerDeleteModal";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function CustomerDeletePage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const request = getCustomer(merchant, id);

  return <CustomerDeleteModal request={request} />;
}
