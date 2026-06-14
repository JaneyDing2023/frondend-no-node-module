import { getCustomer } from "@/app/api/CustomerActions";
import CustomerDetailsModal from "@/components/Customer/Details/CustomerDetailsModal";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const request = getCustomer(merchant, id);

  return <CustomerDetailsModal request={request} />;
}
