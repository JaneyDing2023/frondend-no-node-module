import { getUser } from "@/app/api/UserActions";
import UnlockUser from "@/components/Management/User/Unlock/UnlockUser";
import UserRoute from "@/types/routes/UserRoute";

export default async function UnlockApiCredentialPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userId = parseInt(id);
  const userResponse = getUser(userId);
  return <UnlockUser unlockRequest={userResponse} />;
}
