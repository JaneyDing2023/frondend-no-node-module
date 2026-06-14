import { getScheduledPaymentDetailById } from "@/app/api/ScheduledPaymentActions";
import { getUserGroup } from "@/app/api/UserGroupActions";
import ScheduledPaymentDetailContent from "@/components/Transaction/ScheduledPayment/Detail/ScheduledPaymentDetailContent";
import ScheduledPaymentDetailLoading from "@/components/Transaction/ScheduledPayment/Detail/SchedulePaymentDetailLoading";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { Suspense } from "react";

export default async function ScheduledPaymentDetailPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const detailRequest = getScheduledPaymentDetailById(merchant, id);
  const groupRequest = getUserGroup(profile?.userGroupId ?? 0);

  return (
    <Suspense
      fallback={<ScheduledPaymentDetailLoading />}
      key={`${merchant}-${id}`}
    >
      <ScheduledPaymentDetailContent
        detailRequest={detailRequest}
        userGroupRequest={groupRequest}
      />
    </Suspense>
  );
}
