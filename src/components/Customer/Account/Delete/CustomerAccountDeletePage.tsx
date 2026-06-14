"use client";

import { useRouter } from "@/i18n/navigation";
import CustomerAccountDeleteContent from "./CustomerAccountDeleteContent";

export default function CustomerAccountDeleteModal() {
  const { back } = useRouter();

  return (
    <CustomerAccountDeleteContent
      headerSlotRender={(children) => <>{children}</>}
      onClose={() => {
        back();
      }}
      onExit={() => {
        back();
        back();
      }}
    />
  );
}
