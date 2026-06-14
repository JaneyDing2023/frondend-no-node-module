import { getCurrentUser } from "@/app/api/UserActions";
import UserAddModal from "@/components/Management/User/Add/UserAddModal";

export default async function UserAddPage() {
  const userRequest = getCurrentUser();

  return <UserAddModal userRequest={userRequest} />;
}
