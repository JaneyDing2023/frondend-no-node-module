import { getUser } from "@/app/api/UserActions";
import UserEditModal from "@/components/Management/User/Edit/UserEditModal";
import UserRoute from "@/types/routes/UserRoute";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <UserEditModal userRequest={userRequest} />;
}
