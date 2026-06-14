"use client";

import BillingAddressEntry from "@/components/BillingAddressEntry/BillingAddressEntry";
import FriendlyPaymentMethod from "@/components/Common/FriendlyPaymentMethod";
import PageHeader from "@/components/Common/PageHeader";
import ContactInformationEntry from "@/components/ContactInformationEntry/ContactInformationEntry";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useTerminal, useToken } from "@/hooks/useTerminalHub";
import { ICustomer } from "@/types/ICustomer";
import { IPayor } from "@/types/IPayor";
import { IMerchantAccountConfiguration } from "@/types/configurations/IMerchantAccountConfiguration";
import { PaymentMethod } from "@/types/enums/PaymentMethod";
import { CustomerRoute } from "@/types/routes/CustomerRoute";
import { TerminalActionStatus } from "@/types/terminal/enums/TransactionState";
import {
  VegaButton,
  VegaFlex,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { add, take } from "ramda";
import { ReactNode, useEffect, useState } from "react";
import CardSwipeError from "@/components/Common/CardSwipe/CardSwipeError";
import CardSwipeProgress from "@/components/Common/CardSwipe/CardSwipeProgress";
import CardSwipeSuccess from "./CardSwipeSuccess";

const steps = ["Billing Address", "Contact Information", "Card Swipe"];

export default function CustomerAccountCardSwipeForm({
  customer,
  merchantConfigurations,
  headerSlotRender,
  onBack,
  onCancel,
}: {
  customer: ICustomer;
  merchantConfigurations: IMerchantAccountConfiguration;
  headerSlotRender?: (children: ReactNode) => ReactNode;
  onBack: VoidFunction;
  onCancel: VoidFunction;
}) {
  const params = useParams<CustomerRoute>();
  const [step, setStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [customerAccount, updateCustomerAccount] =
    useObjectReducer<IPayor>(customer);
  const [header, setHeader] = useState("New Payment Method");
  const [subHeader, setSubHeader] = useState(
    "Add a payment method for your customer."
  );
  const [selectedTerminal] = useTerminal();
  const [status, start, cancel] = useToken(params.merchant, Number(params.id));

  useEffect(() => {
    if (step > 1) {
      switch (status.status) {
        case TerminalActionStatus.Failed:
        case TerminalActionStatus.Cancelled:
          setHeader("New Payment Method Failed");
          setSubHeader(
            'Click "Try Again" to try adding your payment method again. To change or edit payment method information, click "Back". To stop adding a payment method and go back to the previous page, click "Cancel".'
          );
          break;
        case TerminalActionStatus.Success:
          setHeader(
            `${FriendlyPaymentMethod({
              paymentMethod: status.paymentMethod || PaymentMethod.Unassigned,
            })} Added`
          );
          setSubHeader(
            'Click "Close" to return to the Customer\'s Payment Methods page, or click "Exit to Customers" to navigate to the Customer Dashboard.'
          );
          break;
      }
    } else {
      setHeader("New Payment Method");
      setSubHeader("Add a payment method for your customer.");
    }
  }, [status.paymentMethod, status.status, step]);

  useEffect(() => {
    setCompletedSteps(take(add(1, step), steps));
  }, [step]);

  const handleBillingAddressSubmit = (data: Partial<IPayor>) => {
    updateCustomerAccount({ type: "evolve", partial: data });
    setStep(1);
  };

  const handleSaveChanges = (data: Partial<IPayor>) => {
    updateCustomerAccount({ type: "evolve", partial: data });
    setStep(2);

    if (selectedTerminal) {
      start(selectedTerminal, {
        processingMethod: "Credit",
        payor: {
          ...customerAccount,
          ...data,
        },
      });
    }
  };

  const handleTryAgain = () => {
    setStep(2);

    if (selectedTerminal) {
      start(selectedTerminal, {
        processingMethod: "Credit",
        payor: customerAccount,
      });
    }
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
      <VegaFlex direction="col" gap="size-12">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          completedSteps={completedSteps}
          steps={steps}
        />
        {step === 0 ? (
          <BillingAddressEntry
            billingInformationDefault={customerAccount}
            merchantConfigurations={merchantConfigurations}
            header="Billing Address"
            subHeader="Add the customer's billing information below."
            onSubmit={handleBillingAddressSubmit}
            actionButtonsFragment={
              <VegaFlex justifyContent="space-between" gap="size-12">
                <VegaButton
                  label="Cancel"
                  variant="secondary"
                  onVegaClick={onBack}
                />
                <VegaButton
                  label="Next"
                  icon="fa-solid fa-chevron-right"
                  iconAlign="right"
                  type="submit"
                  variant="primary"
                />
              </VegaFlex>
            }
          />
        ) : null}
        {step === 1 ? (
          <ContactInformationEntry
            contactDefault={customerAccount}
            merchantConfigurations={merchantConfigurations}
            header="Contact Information"
            subHeader="Add the customer's contact information below."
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
                    label="Next"
                    icon="fa-regular fa-chevron-right"
                    iconAlign="right"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            }
          />
        ) : null}
        {step === 2 && status.status === TerminalActionStatus.InProgress ? (
          <CardSwipeProgress
            onCancel={() => {
              if (selectedTerminal) {
                cancel(selectedTerminal);
              }

              setStep(1);
            }}
          />
        ) : null}
        {step === 2 && status.status === TerminalActionStatus.Success ? (
          <CardSwipeSuccess onBack={onBack} onClose={onCancel} />
        ) : null}
        {step === 2 &&
        (status.status === TerminalActionStatus.Failed ||
          status.status === TerminalActionStatus.Cancelled) ? (
          <CardSwipeError
            message={
              status.message ||
              "That's on us. You may try again now or come back later."
            }
            onBack={() => setStep(1)}
            onCancel={onBack}
            onTryAgain={handleTryAgain}
          />
        ) : null}
      </VegaFlex>
    </>
  );
}
