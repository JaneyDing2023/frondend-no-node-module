"use client";

import { setCustomerDefaultAccount } from "@/app/api/CustomerAccountActions";
import { getCustomer } from "@/app/api/CustomerActions";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import MultiManualBillPayment from "@/components/Payment/MultiManualBillPayment";
import SingleManualBillPayment from "@/components/Payment/SingleManualBillPayment";
import { useSessionStorage } from "@/hooks/useSessionStorage";
import { useRouter } from "@/i18n/navigation";
import BillDataProvider from "@/providers/BillDataProvider";
import { IMerchantPaymentConfiguration } from "@/types/configurations/IMerchantPaymentConfiguration";
import { AccountType } from "@/types/enums/AccountType";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { TokenPaymentMethod } from "@/types/enums/TokenPaymentMethod";
import { ICustomer } from "@/types/ICustomer";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButtonCircle,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaIcon,
  VegaModal,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { takeLast } from "ramda";
import { ReactNode, useState } from "react";
import { createPortal } from "react-dom";

const notify = (title: string, message: string) => {
  VegaNotify.open({
    title,
    duration: 0,
    message,
    type: "error",
  });
};

export default function CustomerAccount({
  customerAccount,
  merchantConfigurations,
  showPayNow,
}: {
  customerAccount: ICustomerAccount;
  merchantConfigurations: IMerchantPaymentConfiguration;
  showPayNow: boolean;
}) {
  const { push } = useRouter();
  const params = useParams<CustomerRoute>();
  const [payBillOpen, setPayBillOpen] = useState(false);
  const [header, setHeader] = useState<ReactNode>();
  const [, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomerAccount | null>(
    SessionStorageKey.CustomerAccountData,
    null
  );

  const isSavedPaymentDisabled = (account: ICustomerAccount) => {
    if (
      account.tokenPaymentMethod === TokenPaymentMethod.Credit &&
      merchantConfigurations.allowCredit
    ) {
      switch (account.paymentMethod) {
        case PaymentMethod.MastercardCredit:
        case PaymentMethod.MastercardDebit:
          return !merchantConfigurations.masterCardIsAccepted;
        case PaymentMethod.AmericanExpressCredit:
        case PaymentMethod.AmericanExpressDebit:
          return !merchantConfigurations.americanExpressIsAccepted;
        case PaymentMethod.DiscoverCredit:
        case PaymentMethod.DiscoverDebit:
          return !merchantConfigurations.discoverIsAccepted;
        case PaymentMethod.VISACredit:
        case PaymentMethod.VisaDebit:
          return !merchantConfigurations.visaIsAccepted;
      }
    } else if (
      account.tokenPaymentMethod === TokenPaymentMethod.ACH &&
      merchantConfigurations.allowAch
    ) {
      if (!merchantConfigurations.allowAch) {
        return true;
      }
      if (
        (account.accountType === AccountType.BusinessSavings ||
          account.accountType === AccountType.PersonalSavings) &&
        merchantConfigurations.onlyAllowChecking
      ) {
        return true;
      }
    }
    return false;
  };

  const [isPaymentMethodDisabled] = useState(
    isSavedPaymentDisabled(customerAccount)
  );

  const handleUpdatePrimary = async () => {
    if (customerAccount.isDefault) {
      return;
    }
    const result = await setCustomerDefaultAccount(
      params.merchant,
      params.id,
      customerAccount
    );

    if (!result.isSuccessful) {
      notify(
        "Setting the default account failed.",
        result.message || "Failed to set default payment, try again later."
      );
    }
  };

  const getCustomerDetails = async () => {
    const getCustomerResult = await getCustomer(
      params.merchant as string,
      params.id
    );
    if (!getCustomerResult.isSuccessful) {
      notify(
        "Getting customer failed.",
        getCustomerResult.message || "Failed to get customer, try again later."
      );
      setCustomerData(null);
      setCustomerAccountData(null);
    } else {
      setCustomerData(getCustomerResult.customer);
    }
    setCustomerAccountData(customerAccount);
    if (merchantConfigurations.isAcceptingBlindPayments) {
      setPayBillOpen(true);
    } else {
      push(`/${params.merchant}/transactions/search`);
    }
  };

  return (
    <>
      <VegaCard
        variant="border"
        padding={{
          top: "size-16",
          bottom: "size-16",
          left: "size-20",
          right: "size-20",
        }}
        key={customerAccount.cardNumber}
      >
        <VegaFlex justifyContent="space-between" alignItems="center">
          <VegaBox>
            <VegaFlex alignItems="baseline">
              {!isPaymentMethodDisabled ? (
                <VegaButtonCircle
                  icon={
                    customerAccount.isDefault ? "fas fa-star" : "far fa-star"
                  }
                  iconColor="text-link"
                  size="small"
                  label={customerAccount.isDefault ? "" : "Make Default"}
                  variant="icon-only"
                  onVegaClick={handleUpdatePrimary}
                />
              ) : null}
              <VegaFlex direction="col">
                <VegaFlex gap="size-4" alignItems="center">
                  <VegaFont variant="font-field-label-em" color="text-primary">
                    <FriendlyPaymentMethod
                      paymentMethod={customerAccount.paymentMethod}
                    />
                  </VegaFont>
                  <VegaFont
                    variant="font-field-label"
                    color="text-primary"
                  >{`ending in ${customerAccount.accountNumber.substring(
                    customerAccount.accountNumber.length - 4
                  )}`}</VegaFont>
                </VegaFlex>
                {!isPaymentMethodDisabled ? (
                  customerAccount.isDefault === true ? (
                    <VegaFont
                      variant="font-footnote1-short"
                      color="text-secondary"
                    >
                      Primary Payment Method
                    </VegaFont>
                  ) : null
                ) : (
                  <VegaFlex gap="size-8">
                    <VegaIcon
                      icon="far fa-circle-info"
                      size="size-16"
                      color="text-danger-link"
                    />
                    <VegaFont
                      variant="font-footnote1-short"
                      color="text-danger-link"
                    >
                      Payment method disabled by merchant.
                    </VegaFont>
                  </VegaFlex>
                )}
              </VegaFlex>
            </VegaFlex>
          </VegaBox>
          <VegaFlex>
            {!isPaymentMethodDisabled ? (
              <>
                {showPayNow ? (
                  <VegaButtonCircle
                    icon="far fa-credit-card"
                    iconColor="text-link"
                    label="Pay Bill"
                    variant="icon-only"
                    size="small"
                    onVegaClick={getCustomerDetails}
                  />
                ) : null}
                <VegaButtonCircle
                  icon="far fa-pen-to-square"
                  iconColor="text-link"
                  label="Edit"
                  variant="icon-only"
                  size="small"
                  onVegaClick={() =>
                    push(
                      `/${params.merchant}/customers/${params.id}/accounts/${encodeURIComponent(customerAccount.nickname)}/edit`
                    )
                  }
                />
              </>
            ) : null}
            <VegaButtonCircle
              icon="fa-regular fa-trash-can-xmark"
              iconColor="text-link"
              label="Delete"
              danger={true}
              variant="icon-only"
              size="small"
              onVegaClick={() =>
                push(
                  `/${params.merchant}/customers/${
                    params.id
                  }/accounts/${encodeURIComponent(customerAccount.nickname)}/delete?paymentMethod=${
                    customerAccount.paymentMethod
                  }&accountLastFour=${takeLast(
                    4,
                    customerAccount.accountNumber
                  )}`
                )
              }
            />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
      {payBillOpen
        ? createPortal(
            <VegaModal
              open={payBillOpen}
              backdrop="static"
              handleClose={() => {
                setPayBillOpen(false);
                setCustomerData(null);
                setCustomerAccountData(null);
                return true;
              }}
              showCloseButton={true}
              size={{ XL: "50%" }}
            >
              <div slot="modal-title">{header}</div>
              <BillDataProvider>
                {merchantConfigurations.multipleBillPaymentsAllowed ? (
                  <MultiManualBillPayment
                    renderHeader={setHeader}
                    setModalState={setPayBillOpen}
                  />
                ) : (
                  <SingleManualBillPayment
                    renderHeader={setHeader}
                    setModalState={setPayBillOpen}
                  />
                )}
              </BillDataProvider>
            </VegaModal>,
            document.body
          )
        : null}
    </>
  );
}
