"use client";

import ErrorCard from "@/components/ErrorCard/ErrorCard";
import BillImageModal from "@/components/Management/Bill/Details/BillImageModal";
import TransactionCustomerSelection from "@/components/Transaction/TransactionCustomerSelection";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { useConcatNonEmptyString } from "@/hooks/useConcatNonEmptyString";
import { useRouter } from "@/i18n/navigation";
import { GetMerchantBillResponse } from "@/types/BillResponse";
import {
  IMerchantBillConfiguration,
  MerchantConfigurationResult,
} from "@/types/configurations";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { ReactNode, use, useState } from "react";
import BillDetailsContent from "./BillDetailsContent";

export default function BillDetails({
  billRequest,
  configurationRequest,
  userGroupRequest,
}: {
  billRequest: Promise<GetMerchantBillResponse>;
  configurationRequest: Promise<
    MerchantConfigurationResult<IMerchantBillConfiguration>
  >;
  userGroupRequest: Promise<UserGroupResponse>;
}) {
  const billResponse = use(billRequest);
  const configurationResponse = use(configurationRequest);
  const userGroupResponse = use(userGroupRequest);
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const params = useParams<CustomerRoute>();
  const navigate = () => {
    push(
      `/${params.merchant}/management/bills?${basePageSearchParams.toString()}`
    );
  };
  const [customerSelectionOpen, setCustomerSelectionOpen] = useState(false);
  const [billImageModalOpen, setBillImageModalOpen] = useState(false);
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [header, renderHeader] = useState<ReactNode>();
  const errorMessages = useConcatNonEmptyString([
    billResponse.isSuccessful ? "" : billResponse.message,
    configurationResponse.isSuccessful ? "" : configurationResponse.message,
    userGroupResponse.isSuccessful ? "" : userGroupResponse.message,
  ]);

  if (
    billResponse.isSuccessful &&
    configurationResponse.isSuccessful &&
    userGroupResponse.isSuccessful
  ) {
    return (
      <>
        {customerSelectionOpen ? (
          <VegaModal
            open={customerSelectionOpen}
            backdrop="static"
            handleClose={() => {
              setCustomerSelectionOpen(false);
              return true;
            }}
          >
            <div slot="modal-title">{header}</div>
            <TransactionCustomerSelection
              renderHeader={renderHeader}
              footer={
                <VegaFlex
                  direction="row"
                  gap="size-16"
                  justifyContent="space-between"
                >
                  <VegaButton
                    variant="secondary"
                    label="Cancel"
                    onVegaClick={() => setCustomerSelectionOpen(false)}
                  ></VegaButton>
                  <VegaFlex direction="row" justifyContent="end" gap="size-8">
                    <VegaButton
                      variant="secondary"
                      label="Back"
                      icon="fa-solid fa-chevron-left"
                      onVegaClick={() => setCustomerSelectionOpen(false)}
                      type="button"
                    ></VegaButton>
                    <VegaButton
                      label="Pay Bill"
                      type="submit"
                      loading={isSubmittingCustomer}
                      onVegaClick={() =>
                        push(`/${params.merchant}/transactions/paymentsummary`)
                      }
                    ></VegaButton>
                  </VegaFlex>
                </VegaFlex>
              }
              setIsSubmitting={setIsSubmittingCustomer}
            />
          </VegaModal>
        ) : null}
        {billImageModalOpen ? (
          <BillImageModal
            open={billImageModalOpen}
            setOpen={setBillImageModalOpen}
            billId={billResponse.bill.billId}
          />
        ) : null}
        <BillDetailsContent
          bill={billResponse.bill}
          configurations={configurationResponse.merchantConfigValues}
          userGroup={userGroupResponse.group}
          onClose={navigate}
          openCustomerSelection={() => setCustomerSelectionOpen(true)}
          openBillImage={() => setBillImageModalOpen(true)}
        />
      </>
    );
  } else {
    return (
      <ErrorCard
        message={
          errorMessages ?? "There was an unknown error getting the bill data."
        }
        onClose={navigate}
      />
    );
  }
}
