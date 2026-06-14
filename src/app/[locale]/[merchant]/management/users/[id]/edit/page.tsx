import { getUser } from "@/app/api/UserActions";
import UserEditPage from "@/components/Management/User/Edit/UserEditPage";
import UserRoute from "@/types/routes/UserRoute";

export default async function UserEdit({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <UserEditPage userRequest={userRequest} />;
}
