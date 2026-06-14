import { getUser } from "@/app/api/UserActions";
import UserDetailModal from "@/components/Management/User/detail/UserDetailModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function UserDetailModalPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <UserDetailModal userRequest={userRequest} />;
}
