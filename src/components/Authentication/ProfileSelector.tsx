"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { setProfile } from "@/app/api/ProfileActions";
import { getUserMerchants } from "@/app/api/UserActions";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { mapRoleToWords } from "@/mappers/mapRoleToWords";
import { IBill } from "@/types/Bill.types";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { IProfile } from "@/types/IProfile";
import { VegaThemeManager } from "@globalpayments/vega";
import {
  VegaAppFooter,
  VegaBox,
  VegaBrandLogo,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { concat, head, isEmpty, not } from "ramda";
import { useRef, useState } from "react";
import ProfileSelector from "../images/ProfileSelector";

VegaThemeManager.applyBranding("gp");

const getUserInfo = (
  session: ReturnType<typeof authClient.useSession>["data"],
  selectedProfile: string
) => {
  const profile = session?.user?.profiles?.find(
    (p: IProfile) => p.userId.toString() === selectedProfile
  );
  const userName = profile?.userName ?? session?.user?.userName ?? "";
  const userId = profile?.userId ?? session?.user?.userId ?? 0;
  const defaultMerchant = profile?.merchant ?? session?.user?.merchant ?? "";

  return [userName, userId, defaultMerchant];
};

const getCallbackUrlSegments = (callbackUrl: string = "") => {
  const segments = callbackUrl.split("/").filter((x) => x);

  if (
    not(
      (routing.locales as readonly string[]).includes(
        head(segments) ?? routing.defaultLocale
      )
    )
  ) {
    return [routing.defaultLocale, ...segments];
  } else {
    return segments;
  }
};

export default function ProfileSelectorPage({
  callbackUrl,
  currentProfile,
}: {
  callbackUrl?: string;
  currentProfile?: { id: string; name: string };
}) {
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<string>(
    session?.user?.profiles
      ?.find(
        (p: IProfile) =>
          p.userName === (currentProfile?.name || session?.user?.userName)
      )
      ?.userId.toString()
  );
  const [, setBillData] = useSessionStorage<IBill[]>(
    SessionStorageKey.BillData
  );
  const [, setCustomerData] = useSessionStorage(SessionStorageKey.CustomerData);
  const [, setCustomerAccountData] = useSessionStorage(
    SessionStorageKey.CustomerAccountData
  );

  const { replace } = useRouter();
  const profiles = useRef(
    session?.user.profiles?.map((p: IProfile) => ({
      id: p.userId.toString(),
      displayName: `${p.userName} | ${mapRoleToWords(p.role)}`,
    }))
  );

  return (
    <VegaFlex gap="size-112" direction="col">
      <VegaBox
        padding={{ y: "size-24", x: "size-40" }}
        backgroundColor="bg-primary"
      >
        <VegaFlex direction="col" gap="size-8">
          <VegaBrandLogo />
          <VegaFont color="text-secondary">Virtual Terminal+</VegaFont>
        </VegaFlex>
      </VegaBox>
      <VegaBox margin={{ x: "size-112" }}>
        <VegaFlex gap="size-40">
          <ProfileSelector altText="Profile Image" />
          <VegaBox flexGrow={2}>
            <VegaCard padding="size-64">
              <VegaFlex direction="col" justifyContent="center">
                <VegaFont
                  variant="font-field-label-em"
                  textAlign="center"
                  color="text-accent2-primary"
                >
                  Welcome to Virtual Terminal+
                </VegaFont>
                <VegaFont variant="font-h2" textAlign="center">
                  {session?.user.name}
                </VegaFont>
              </VegaFlex>
              <VegaCard backgroundColor="bg-page" padding="size-24">
                <VegaFlex direction="col" gap="size-24">
                  <VegaInputSelect
                    id="profileSelector"
                    label="Select your profile"
                    source={profiles.current}
                    vegaDropdownProps={{
                      searchable: false,
                    }}
                    value={selectedProfile}
                    onVegaChange={(e) => {
                      setSelectedProfile(e.detail as string);
                    }}
                  />
                  <VegaFlex justifyContent="end">
                    <VegaButton
                      label="Continue"
                      loading={loading}
                      onVegaClick={async () => {
                        setLoading(true);
                        setBillData([]);
                        setCustomerData(null);
                        setCustomerAccountData(null);

                        const [userName, userId, defaultMerchant] = getUserInfo(
                          session,
                          selectedProfile
                        );

                        await setProfile(
                          userId.toString(),
                          userName.toString()
                        );

                        const segments = getCallbackUrlSegments(callbackUrl);
                        const [, merchant] = segments;
                        const merchantsResponse = await getUserMerchants();

                        if (isEmpty(callbackUrl)) {
                          replace(concat("/", defaultMerchant));
                        } else {
                          if (
                            merchantsResponse.isSuccessful &&
                            merchantsResponse.merchants?.some(
                              (x) => x.name === merchant
                            )
                          ) {
                            replace(callbackUrl ?? "");
                          } else {
                            replace(
                              `/${defaultMerchant}?errorType=Access Denied&error=This profile does not have permission to view the merchant account you tried to access. You have been redirected to your default merchant account.`
                            );
                          }
                        }
                      }}
                    />
                  </VegaFlex>
                </VegaFlex>
              </VegaCard>
            </VegaCard>
          </VegaBox>
        </VegaFlex>
      </VegaBox>
      <VegaFlex justifyContent="center">
        <VegaAppFooter
          termOfUseLabel="Terms of use"
          privacyPolicyLabel="Privacy Policy"
        />
      </VegaFlex>
    </VegaFlex>
  );
}
