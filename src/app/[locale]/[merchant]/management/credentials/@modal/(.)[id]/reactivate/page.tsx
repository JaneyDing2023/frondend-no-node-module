import { getUser } from "@/app/api/UserActions";
import ReactivateApiCredentialsModal from "@/components/Management/ApiCredentials/Reactivate/ReactivateApiCredentialsModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function ReactivateApiCredentialsModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userId = parseInt(id);
  const userRequest = getUser(userId);

  return <ReactivateApiCredentialsModal userRequest={userRequest} />;
}
