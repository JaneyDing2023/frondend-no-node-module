import { getCustomer } from "@/app/api/CustomerActions";
import CustomerDetails from "@/components/Customer/Details/CustomerDetails";
import { CustomerRoute } from "@/types/routes/CustomerRoute";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<CustomerRoute>;
}) {
  const { merchant, id } = await params;
  const request = getCustomer(merchant, id);

  return <CustomerDetails request={request} />;
}
