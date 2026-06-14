import { getCurrentUser } from "@/app/api/UserActions";
import UserAddPage from "@/components/Management/User/Add/UserAddPage";

export default async function UserAdd() {
  const userRequest = getCurrentUser();

  return <UserAddPage userRequest={userRequest} />;
}
