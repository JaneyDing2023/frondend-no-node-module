import { getUser } from "@/app/api/UserActions";
import ApiCredentialDetailModal from "@/components/Management/ApiCredentials/Detail/ApiCredentialModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function ApiCredentialDetailModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <ApiCredentialDetailModal userRequest={userRequest} />;
}
