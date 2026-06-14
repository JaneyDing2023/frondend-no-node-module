import { getUser } from "@/app/api/UserActions";
import EditApiCredentialsModal from "@/components/Management/ApiCredentials/Edit/EditApiCredentialsModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function EditApiCredentialsModalRoute({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const request = getUser(Number(id));

  return <EditApiCredentialsModal request={request} />;
}
