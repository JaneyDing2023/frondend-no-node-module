"use client";

import PageHeader from "@/components/Common/PageHeader";
import Logout from "@/components/images/Logout";
import { useRouter } from "@/i18n/navigation";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaModal,
} from "@globalpayments/vega-react";
import { useEffect, useState } from "react";
import { useIdleTimer } from "react-idle-timer";
import { authClient } from "./[locale]/auth/client";

export default function Idler({
  signOutUrl,
  signOutTime,
}: {
  signOutUrl: string;
  signOutTime: number;
}) {
  const promptMilliseconds = 60 * 1000;
  const logoutMilliseconds = (signOutTime + 1) * 60 * 1000;
  const [remainingStr, setRemainingStr] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const { push } = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          push(signOutUrl);
        },
      },
    });
  };

  const onIdle = () => {
    setIsOpen(false);
    handleSignOut();
  };

  const onPrompt = () => {
    setIsOpen(true);
  };

  const { getRemainingTime, activate } = useIdleTimer({
    onIdle,
    onPrompt,
    timeout: logoutMilliseconds,
    throttle: 500,
    promptBeforeIdle: promptMilliseconds,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.ceil(getRemainingTime() / 1000);
      const date = new Date(0);
      date.setSeconds(remaining);
      const timeString = date.toISOString().substring(14, 19);
      setRemainingStr(timeString);
    }, 500);

    return () => {
      clearInterval(interval);
    };
  });

  if (isOpen) {
    return (
      <VegaModal
        open={isOpen}
        size={{ L: "40%" }}
        backdrop="static"
        onVegaClose={() => {
          activate();
          setIsOpen(false);
          return true;
        }}
      >
        <div slot="modal-title">
          <PageHeader textPrimary="Are you still there?" textSecondary="" />
        </div>
        <VegaFlex gap="size-32" direction="col">
          <VegaCard variant="border" padding={{ y: "size-20", x: "size-40" }}>
            <VegaFlex gap="size-40" alignItems="center">
              <VegaFlex direction="col" gap="size-16">
                <VegaFont variant="font-h4" color="text-primary">
                  <VegaFont variant="font-h4" color="text-accent2-primary">
                    {remainingStr}&nbsp;
                  </VegaFont>
                  until logout
                </VegaFont>
                <VegaFont>
                  It looks like you have been away for a bit. For your security,
                  we&#39;ll log you out soon.
                </VegaFont>
                <VegaFont>
                  To keep your session active, select &#34;Stay Logged In&#34;.
                </VegaFont>
              </VegaFlex>
              <Logout altText="It looks like you have been away for a bit. For your security, we will log you out soon." />
            </VegaFlex>
          </VegaCard>
          <VegaFlex justifyContent="end" gap="size-12">
            <VegaButton
              label="Log Out"
              variant="secondary"
              onVegaClick={() => {
                setIsOpen(false);
                handleSignOut();
              }}
            />
            <VegaButton
              label="Stay Logged In"
              icon="fa-solid fa-share"
              variant="primary"
              onVegaClick={() => {
                activate();
                setIsOpen(false);
              }}
            />
          </VegaFlex>
        </VegaFlex>
      </VegaModal>
    );
  } else {
    return null;
  }
}
