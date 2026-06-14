import { getUser } from "@/app/api/UserActions";
import EditApiCredentialsPage from "@/components/Management/ApiCredentials/Edit/EditApiCredentialsModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function EditApiCredentialsPageRoute({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const request = getUser(Number(id));

  return <EditApiCredentialsPage request={request} />;
}
