import { getUser } from "@/app/api/UserActions";
import ReactivateUserModal from "@/components/Management/User/Reactivate/ReactivateUserModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function ReactivateModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <ReactivateUserModal userRequest={userRequest} />;
}
