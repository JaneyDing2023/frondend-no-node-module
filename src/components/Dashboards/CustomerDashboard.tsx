import CustomerSearchQuickAction from "../QuickActions/Customers/CustomerSearchQuickAction";
import { QuickActionsGroup } from "../QuickActions/QuickActionsGroup";

export default async function CustomerDashboard({
  merchant,
}: {
  merchant: string;
}) {
  return (
    <>
      <QuickActionsGroup title="Customers">
        <CustomerSearchQuickAction merchant={merchant} />
      </QuickActionsGroup>
    </>
  );
}
