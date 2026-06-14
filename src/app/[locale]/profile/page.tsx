import {
  impersonatedUserIdKey,
  impersonatedUserNameKey,
} from "@/app/api/types/ImpersonatedUserKeys";
import ProfileSelectorPage from "@/components/Authentication/ProfileSelector";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export default async function Profile({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}) {
  const store = await cookies();
  const userId = store.get(impersonatedUserIdKey);
  const userName = store.get(impersonatedUserNameKey);
  const params = await searchParams;

  return (
    <ProfileSelectorPage
      callbackUrl={params.callbackUrl}
      currentProfile={{ id: userId?.value ?? "", name: userName?.value ?? "" }}
    />
  );
}
