"use server";
import { getFutureDatedTransactionById } from "@/app/api/FutureDatedPaymentActions";
import { getMerchantPaymentConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import EditFutureDatedTransactionContent from "@/components/Transaction/FutureDated/Edit/EditFutureDatedTransactionContent";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function EditFutureDatedPaymentsPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const futureDatedTask = getFutureDatedTransactionById(merchant, id);
  const configurationTask = getMerchantPaymentConfigurations(merchant);

  return (
    <EditFutureDatedTransactionContent
      paymentRequest={futureDatedTask}
      configRequest={configurationTask}
    />
  );
}
