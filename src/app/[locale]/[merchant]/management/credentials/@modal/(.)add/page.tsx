import { getCurrentUser } from "@/app/api/UserActions";
import AddApiCredentialsModal from "@/components/Management/ApiCredentials/Add/AddApiCredentialsModal";

export default async function AddApiCredentialsModalRoute() {
  const request = getCurrentUser();

  return <AddApiCredentialsModal request={request} />;
}
