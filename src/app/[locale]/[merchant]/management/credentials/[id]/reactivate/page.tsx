import { getUser } from "@/app/api/UserActions";
import ReactivateApiCredentialsPage from "@/components/Management/ApiCredentials/Reactivate/ReactivateApiCredentialsPage";
import UserRoute from "@/types/routes/UserRoute";

export default async function ReactivateApiPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <ReactivateApiCredentialsPage userRequest={userRequest} />;
}
