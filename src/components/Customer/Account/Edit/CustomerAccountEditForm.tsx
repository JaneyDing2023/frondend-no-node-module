"use client";

import { updateCustomerAccount } from "@/app/api/CustomerAccountActions";
import BillingAddressEntry from "@/components/BillingAddressEntry/BillingAddressEntry";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import PageHeader from "@/components/Common/PageHeader";
import ContactInformationEntry from "@/components/ContactInformationEntry/ContactInformationEntry";
import CustomerAccountEditFailed from "@/components/Customer/Account/Edit/EditFailed/CustomerAccountEditFailed";
import CustomerAccountEditProcessing from "@/components/Customer/Account/Edit/EditProcessing/CustomerAccountEditProcessing";
import CustomerAccountEditSuccess from "@/components/Customer/Account/Edit/EditSuccess/CustomerAccountEditSuccess";
import PaymentMethodEdit from "@/components/PaymentMethodEdit/PaymentMethodEdit";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useRouter } from "@/i18n/navigation";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { ProgressState } from "@/types/enums/ProgressState";
import { IBaseResponse } from "@/types/IBaseResponse";
import { ICustomerAccount } from "@/types/ICustomerAccount";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import {
  VegaButton,
  VegaFlex,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { equals } from "ramda";
import { ReactNode, useEffect, useState } from "react";

const steps = [
  "Payment Method",
  "Billing Address",
  "Contact Information",
  "Saving Changes",
];

export default function CustomerAccountEditForm({
  customerAccount,
  merchantConfigurations,
  headerSlotRender,
  onBack,
  onCancel,
}: {
  customerAccount: ICustomerAccount;
  merchantConfigurations: IMerchantAccountConfiguration;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onBack: VoidFunction;
  onCancel: VoidFunction;
}) {
  const basePageSearchParam = useBasePageSearchParams();
  const [progressState, setProgressState] = useState(ProgressState.NotStarted);
  const [editResponse, setEditResponse] = useState<IBaseResponse>();
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [header, setHeader] = useState("Edit Payment Method");
  const [subHeader, setSubHeader] = useState(
    `Edit customer's ${FriendlyPaymentMethod({
      paymentMethod: customerAccount?.paymentMethod || PaymentMethod.Unassigned,
    })} payment method.`
  );
  const [account, updateAccount] = useObjectReducer(customerAccount);
  const { push } = useRouter();
  const params = useParams<CustomerRoute>();

  useEffect(() => {
    if (editResponse) {
      if (editResponse.isSuccessful) {
        setProgressState(ProgressState.Succeeded);
        setHeader(
          `Edited ${FriendlyPaymentMethod({
            paymentMethod:
              customerAccount?.paymentMethod || PaymentMethod.Unassigned,
          })}`
        );
        setSubHeader(
          'Click "Close" to return to the Customer\'' +
            's Payment Methods page, or click "Exit to Customer" to navigate to the Customer Dashboard.'
        );
        setAllComplete();
      } else {
        setProgressState(ProgressState.Failed);
        setHeader(`Edit Payment Method Failed`);
        setSubHeader(
          `Click "Try Again" to try saving your changes again. To change or edit payment information, ` +
            `click "Back." To stop editing a payment and go back to the previous page, click "Cancel."`
        );
      }
    } else if (equals(progressState, ProgressState.InProgress)) {
      setSubHeader("View the status of editing your payment method.");
    } else {
      setHeader("Edit Payment Method");
      setSubHeader(
        `Edit customer's ${FriendlyPaymentMethod({
          paymentMethod:
            customerAccount?.paymentMethod || PaymentMethod.Unassigned,
        })} payment method.`
      );
    }
  }, [progressState, editResponse, customerAccount?.paymentMethod]);

  const handlePaymentMethodSubmit = (data: Partial<ICustomerAccount>) => {
    updateAccount({ type: "evolve", partial: data });
    setStep(1);
  };

  const handleBillingAddressSubmit = (data: Partial<ICustomerAccount>) => {
    updateAccount({ type: "evolve", partial: data });
    setStep(2);
  };

  const handleSaveChanges = async (data: Partial<ICustomerAccount>) => {
    setEditResponse(undefined);
    setStep(3);
    setProgressState(ProgressState.InProgress);
    updateAccount({ type: "evolve", partial: data });

    const result = await updateCustomerAccount(params.merchant, params.id, {
      ...account,
      ...data,
    });

    setEditResponse(result);
  };

  const handleBackClicked = () => {
    setStep((step) => Math.max(step - 1, 0));
  };

  return (
    <>
      {headerSlotRender
        ? headerSlotRender(
            <PageHeader textPrimary={header} textSecondary={subHeader} />
          )
        : null}
      <VegaFlex direction="col" gap="size-16">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          completedSteps={completedSteps}
          steps={steps}
        />
        {step === 0 ? (
          <PaymentMethodEdit
            customerAccount={account}
            onBack={onBack}
            onSubmit={handlePaymentMethodSubmit}
          />
        ) : null}
        {step === 1 ? (
          <BillingAddressEntry
            billingInformationDefault={account}
            merchantConfigurations={merchantConfigurations}
            header="Billing Address"
            subHeader="Edit the customer's billing information below."
            onSubmit={handleBillingAddressSubmit}
            actionButtonsFragment={
              <VegaFlex justifyContent="space-between" gap="size-12">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onBack}
                />
                <VegaFlex gap="size-12">
                  <VegaButton
                    label="Back"
                    icon="fa-solid fa-chevron-left"
                    variant="secondary"
                    onVegaClick={handleBackClicked}
                  />
                  <VegaButton
                    label="Next"
                    icon="fa-solid fa-chevron-right"
                    iconAlign="right"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            }
          />
        ) : null}
        {step === 2 ? (
          <ContactInformationEntry
            contactDefault={account}
            merchantConfigurations={merchantConfigurations}
            header="Contact Information"
            subHeader="Edit the customer's contact information below."
            onSubmit={handleSaveChanges}
            actionButtonsFragment={
              <VegaFlex justifyContent="space-between" gap="size-12">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onBack}
                />
                <VegaFlex gap="size-12">
                  <VegaButton
                    label="Back"
                    icon="fa-solid fa-chevron-left"
                    variant="secondary"
                    onVegaClick={handleBackClicked}
                  />
                  <VegaButton
                    label="Save Changes"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            }
          />
        ) : null}
        {step === 3 && equals(progressState, ProgressState.InProgress) ? (
          <CustomerAccountEditProcessing />
        ) : null}
        {step === 3 && equals(progressState, ProgressState.Succeeded) ? (
          <CustomerAccountEditSuccess
            onDone={() =>
              push(
                `/${
                  params.merchant
                }/customers?${basePageSearchParam.toString()}`
              )
            }
            onClose={() =>
              push(`/${params.merchant}/customers/${params.id}/accounts/`)
            }
          />
        ) : null}
        {step === 3 && equals(progressState, ProgressState.Failed) ? (
          <CustomerAccountEditFailed
            onTryAgain={() => {
              handleSaveChanges(account);
            }}
            onCancel={onCancel}
            onBack={() => {
              setStep(2);
            }}
            message={
              editResponse?.message ||
              "An error occurred while attempting to edit the payment account."
            }
          />
        ) : null}
      </VegaFlex>
    </>
  );
}
