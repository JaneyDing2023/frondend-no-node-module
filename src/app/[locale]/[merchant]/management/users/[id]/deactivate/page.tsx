import { getUser } from "@/app/api/UserActions";
import DeactivateUserPage from "@/components/Management/User/Deactivate/DeactivateUserPage";
import UserRoute from "@/types/routes/UserRoute";

export default async function DeactivatePage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <DeactivateUserPage userRequest={userRequest} />;
}
