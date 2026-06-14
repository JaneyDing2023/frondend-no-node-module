import { getUser } from "@/app/api/UserActions";
import DeactivateUserModal from "@/components/Management/User/Deactivate/DeactivateUserModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function DeactivateModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <DeactivateUserModal userRequest={userRequest} />;
}
