import { getUser } from "@/app/api/UserActions";
import DeactivateApiCredentialsModal from "@/components/Management/ApiCredentials/Deactivate/DeactivateApiCredentialsModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function DeactivateApiCredentialsModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userId = parseInt(id);
  const userRequest = getUser(userId);

  return <DeactivateApiCredentialsModal userRequest={userRequest} />;
}
