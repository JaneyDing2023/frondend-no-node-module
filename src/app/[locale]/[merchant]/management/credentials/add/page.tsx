import { getCurrentUser } from "@/app/api/UserActions";
import AddApiCredentialsPage from "@/components/Management/ApiCredentials/Add/AddApiCredentialsPage";

export default function AddApiCredentialsPageRoute() {
  const request = getCurrentUser();

  return <AddApiCredentialsPage request={request} />;
}
