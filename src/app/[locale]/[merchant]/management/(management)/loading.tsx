import QuickActions from "@/components/QuickActions/QuickActions";
import { QuickActionsGroup } from "@/components/QuickActions/QuickActionsGroup";
import FavoriteGroupSkeleton from "@/components/Skeletons/FavoriteGroupSkeleton";

export default function ManagementDashboardLoading() {
  return (
    <>
      <QuickActions>
        <QuickActionsGroup title="Management">
          <FavoriteGroupSkeleton />
        </QuickActionsGroup>
      </QuickActions>
    </>
  );
}
