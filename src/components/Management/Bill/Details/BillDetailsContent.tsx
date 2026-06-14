"use client";

import BillDisplay from "@/components/BillDisplay/BillDisplay";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import { IMerchantBill } from "@/types/Bill.types";
import { IMerchantBillConfiguration } from "@/types/configurations";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomer } from "@/types/ICustomer";
import { BillRoute } from "@/types/routes/BillRoute";
import { IUserGroup } from "@/types/UserGroup.types";
import { DropdownSourceItem } from "@globalpayments/vega";
import {
  VegaButtonGroup,
  VegaButtonGroupItem,
  VegaFlex,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals, prepend } from "ramda";
import { useMemo } from "react";

export default function BillDetailsContent({
  bill,
  configurations,
  userGroup,
  openCustomerSelection,
  openBillImage,
  onClose,
}: {
  bill: IMerchantBill;
  configurations: IMerchantBillConfiguration;
  userGroup: IUserGroup;
  openCustomerSelection: VoidFunction;
  openBillImage: VoidFunction;
  onClose: VoidFunction;
}) {
  const { push } = useRouter();
  const params = useParams<BillRoute>();
  const [billData, setBillData] = useSessionStorage<IMerchantBill[]>(
    SessionStorageKey.BillData
  );
  const [] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    bill.customer || null
  );

  const otherActions = useMemo<DropdownSourceItem[]>(() => {
    const base: DropdownSourceItem[] = [
      {
        key: "billImage",
        label: "View Bill Image",
        prefixIcon: "fa-regular fa-image",
      },
      {
        key: "deleteBill",
        label: "Delete Bill",
        prefixIcon: "fa-regular fa-trash-xmark",
        danger: true,
      },
    ];

    const payNowItem: DropdownSourceItem = {
      key: "payNow",
      label: configurations.multipleBillPaymentsAllowed
        ? "Add To Cart"
        : "Pay Now",
      prefixIcon: configurations.multipleBillPaymentsAllowed
        ? "far fa-cart-plus"
        : "far fa-credit-card",
    };

    return userGroup.preventVirtualTerminalAccess
      ? base
      : prepend(payNowItem, base);
  }, [
    userGroup.preventVirtualTerminalAccess,
    configurations.multipleBillPaymentsAllowed,
  ]);

  const handleActionButtonClicked = (key: string) => {
    if (equals("editBill", key)) {
      push(`/${params.merchant}/management/bills/${params.id}/edit`);
    } else if (equals("deleteBill", key)) {
      push(`/${params.merchant}/management/bills/${params.id}/delete`);
    } else if (equals("payNow", key)) {
      const pendingBill = billData.find((x) => x.id === bill.id);
      if (!pendingBill) {
        setBillData([...billData, bill]);
      }

      if (configurations.multipleBillPaymentsAllowed) {
        push(`/${params.merchant}/transactions/search`);
      } else {
        openCustomerSelection();
      }
    } else if (equals("billImage", key)) {
      openBillImage();
    }
  };

  return (
    <ContentPage
      header="View Bill"
      subHeader="Review your bill information."
      buttonToolTip="Return to Bill Search page."
      onBackClick={onClose}
    >
      <BillDisplay bill={bill} />
      <VegaFlex justifyContent="end" gap="size-12">
        <VegaButtonGroup
          id="billActions"
          onVegaClick={(e) => handleActionButtonClicked(e.detail)}
          iconAlign="left"
        >
          <VegaButtonGroupItem
            itemKey="editBill"
            label="Edit Bill"
            icon="far fa-pen-to-square"
          />
          <VegaButtonGroupItem
            itemKey="otherActions"
            icon="fa-solid fa-chevron-down"
            dropdownProps={{
              trigger: "click",
            }}
            dropdownSource={otherActions}
          />
        </VegaButtonGroup>
      </VegaFlex>
    </ContentPage>
  );
}
