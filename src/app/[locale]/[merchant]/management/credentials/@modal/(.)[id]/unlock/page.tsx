import { getUser } from "@/app/api/UserActions";
import UnlockUserModal from "@/components/Management/User/Unlock/UnlockUserModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function UnlockApiCredentialModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userId = parseInt(id);
  const userResponse = getUser(userId);

  return <UnlockUserModal unlockRequest={userResponse} />;
}
