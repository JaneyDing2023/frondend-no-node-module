import { getUser } from "@/app/api/UserActions";
import UserDetail from "@/components/Management/User/detail/UserDetail";
import UserRoute from "@/types/routes/UserRoute";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <UserDetail userRequest={userRequest} />;
}
