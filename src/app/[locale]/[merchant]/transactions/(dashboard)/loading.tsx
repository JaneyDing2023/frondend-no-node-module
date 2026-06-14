import QuickActions from "@/components/QuickActions/QuickActions";
import { QuickActionsGroup } from "@/components/QuickActions/QuickActionsGroup";
import FavoriteGroupSkeleton from "@/components/Skeletons/FavoriteGroupSkeleton";

export default function TransactionDashboardLoading() {
  return (
    <>
      <QuickActions>
        <QuickActionsGroup title="Transactions">
          <FavoriteGroupSkeleton />
        </QuickActionsGroup>
      </QuickActions>
    </>
  );
}
