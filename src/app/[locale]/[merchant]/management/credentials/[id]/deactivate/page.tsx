import { getUser } from "@/app/api/UserActions";
import DeactivateApiCredentialsPage from "@/components/Management/ApiCredentials/Deactivate/DeactivateApiCredentialsPage";
import UserRoute from "@/types/routes/UserRoute";

export default async function DeactivateApiPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <DeactivateApiCredentialsPage userRequest={userRequest} />;
}
