"use client";

import { useSessionStorage } from "@/hooks/useSessionStorage";
import { Link, useRouter } from "@/i18n/navigation";
import { SessionStorageKey } from "@/types/enums/SessionStorageKey";
import { ICustomer } from "@/types/ICustomer";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import { VegaFlex, VegaFont, VegaForm } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import CustomerSelector from "../Customer/CustomerSelector";
import PageCard from "../Page/PageCard";

export default function TransactionCustomerSelection({
  footer,
  setIsSubmitting,
  renderHeader,
}: {
  footer: ReactNode;
  setIsSubmitting: (value: boolean) => void;
  renderHeader?: (node: ReactNode) => void;
}) {
  const [customerData, setCustomerData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerData,
    null
  );
  const [, setBillData] = useSessionStorage(SessionStorageKey.BillData);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(
    customerData
  );
  const [, setCustomerAccountData] = useSessionStorage<ICustomer | null>(
    SessionStorageKey.CustomerAccountData
  );

  const customerSelectionForm = useRef<HTMLVegaFormElement>(null);
  const params = useParams<MerchantRoute>();
  const { push } = useRouter();

  const onSubmit = async (e: VegaFormCustomEvent<unknown>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setCustomerData(selectedCustomer as ICustomer);
    push(`/${params.merchant}/transactions/paymentsummary`);
  };

  useEffect(() => {
    setCustomerData(selectedCustomer);
  }, [setCustomerData, selectedCustomer]);

  useEffect(() => {
    if (renderHeader) {
      renderHeader(
        <VegaFlex direction="col" gap="size-4">
          <VegaFont variant="font-h4" color="text-primary">
            Search Customer{" "}
            <VegaFont variant="font-h4" color="text-secondary">
              (optional)
            </VegaFont>
          </VegaFont>
          <VegaFont variant="font-p2-short" color="text-secondary">
            Select a customer to access their stored payment methods.
          </VegaFont>
        </VegaFlex>
      );
    }
  }, [renderHeader]);

  return (
    <VegaForm
      data-vega-form="addBillForm"
      onVegaFormSubmit={onSubmit}
      ref={customerSelectionForm}
    >
      <VegaFlex gap="size-20" direction="col">
        <PageCard variant="border" header="Search Customer">
          <VegaFont color="text-secondary" variant="font-footnote1-short">
            Search a customer to access the payment methods on their account, or
            continue without selecting a customer.
          </VegaFont>
          <VegaFont color="text-secondary" variant="font-footnote1-short">
            To add a new customer, visit the{" "}
            <Link
              href={`/${params.merchant}/customers/`}
              onClick={() => {
                setCustomerData(null);
                setBillData([]);
                setCustomerAccountData(null);
              }}
            >
              Customer
            </Link>{" "}
            section of your navigation and return to this task later. Your
            changes will not be saved.
          </VegaFont>
          <CustomerSelector
            customer={selectedCustomer}
            updateSelectedCustomer={setSelectedCustomer}
          />
        </PageCard>
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
