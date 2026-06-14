"use client";

import { useMerchants } from "@/hooks/useMerchants";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useSetLoadingIndicator } from "@/hooks/useSetLoadingIndicator";
import { useRouter } from "@/i18n/navigation";
import { IBill } from "@/types/Bill.types";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomer } from "@/types/ICustomer";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaAppHeaderButton } from "@globalpayments/vega-react";
import { VegaAppHeaderButtonCustomEvent } from "@globalpayments/vega/dist/types/components";
import { MerchantInfo } from "better-auth/types";
import { useParams, useSelectedLayoutSegment } from "next/navigation";
import { find, head, isEmpty, propEq } from "ramda";
import { useCallback, useEffect, useState } from "react";

interface ISelectedMerchant {
  isDefault: boolean;
  value?: MerchantInfo;
}

export default function MerchantSelector({
  environment,
}: {
  environment: string;
}) {
  const params = useParams<MerchantRoute>();
  const { replace } = useRouter();
  const [, setBillData] = useSessionStorage<IBill[]>(
    SessionStorageKey.BillData
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData
  );
  const userMerchants = useMerchants();
  const setLoadingIndicator = useSetLoadingIndicator();
  const [, setCustomerData] = useSessionStorage(SessionStorageKey.CustomerData);
  const segment = useSelectedLayoutSegment();
  const getMerchantOrDefault = useCallback(
    (merchantName: string = "") => {
      if (isEmpty(merchantName)) {
        return {
          isDefault: false,
          value: head(userMerchants),
        };
      }

      const merchant = find(propEq(merchantName, "name"), userMerchants);

      if (merchant) {
        return {
          isDefault: false,
          value: merchant,
        };
      }

      return {
        isDefault: true,
        value: head(userMerchants),
      };
    },
    [userMerchants]
  );
  const [selectedMerchant, setSelectedMerchant] = useState<ISelectedMerchant>(
    getMerchantOrDefault(decodeURIComponent(params.merchant))
  );

  const handleMerchantSelection = (
    e: VegaAppHeaderButtonCustomEvent<string>
  ) => {
    if (e.detail === decodeURIComponent(params.merchant)) {
      return;
    }

    setLoadingIndicator(true, "Swapping Merchants...");
    setSelectedMerchant(getMerchantOrDefault(decodeURIComponent(e.detail)));
  };

  useEffect(() => {
    const encodedMerchantName = encodeURIComponent(
      selectedMerchant.value?.name ?? ""
    );

    if (selectedMerchant.value && params.merchant !== encodedMerchantName) {
      setCustomerData(null);
      setBillData([]);
      setCustomerAccountData(null);

      //Update Pendo
      (
        window as Window &
          typeof globalThis & {
            pendo: {
              identify: (options: {
                account: { id: string; name: string; environment: string };
              }) => void;
            };
          }
      ).pendo.identify({
        account: {
          id: selectedMerchant.value.name, // Required if using Pendo Feedback, default uses the value 'ACCOUNT-UNIQUE-ID'
          name: selectedMerchant.value.friendlyName, // Optional
          environment,
          // is_paying:    // Recommended if using Pendo Feedback
          // monthly_value:// Recommended if using Pendo Feedback
          // planLevel:    // Optional
          // planPrice:    // Optional
          // creationDate: // Optional

          // You can add any additional account level key-values here,
          // as long as it's not one of the above reserved names.
        },
      });

      if (segment === "signin") {
        replace(`/${encodedMerchantName}`);
      } else {
        replace(
          `/${encodedMerchantName}/${segment ?? ""}${selectedMerchant.isDefault ? "?errorType=Access Denied&error=This profile does not have permission to view the merchant account you tried to access. You have been redirected to your default merchant account." : ""}`
        );
      }
    }
  }, [
    environment,
    params.merchant,
    replace,
    segment,
    selectedMerchant,
    setBillData,
    setCustomerData,
  ]);

  return (
    <VegaAppHeaderButton
      id="MerchantSelection"
      label={selectedMerchant?.value?.friendlyName || ""}
      onVegaDropdownClick={handleMerchantSelection}
      showMenuArrowIcon={true}
      dropdown={{
        source: userMerchants.map((merchant) => ({
          label: merchant.friendlyName,
          key: merchant.name,
        })),
        virtualizationThreshold: 0,
      }}
    />
  );
}
