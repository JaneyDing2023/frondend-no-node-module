import { getUser } from "@/app/api/UserActions";
import ReactivateUserPage from "@/components/Management/User/Reactivate/ReactivateUserPage";
import UserRoute from "@/types/routes/UserRoute";

export default async function ReactivatePage({
  params,
}: {
  params: Promise<UserRoute>;
}) {
  const { id } = await params;
  const userRequest = getUser(Number(id));

  return <ReactivateUserPage userRequest={userRequest} />;
}
