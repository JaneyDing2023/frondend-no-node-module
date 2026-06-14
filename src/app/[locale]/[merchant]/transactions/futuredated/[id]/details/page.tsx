import { getFutureDatedTransactionById } from "@/app/api/FutureDatedPaymentActions";
import FutureDatedTransactionDetailsContent from "@/components/Transaction/FutureDated/Detail/FutureDatedTransactionDetailsContent";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function FutureDatedTransactionDetailsPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const transactionRequest = getFutureDatedTransactionById(merchant, id);

  return (
    <FutureDatedTransactionDetailsContent
      transactionRequest={transactionRequest}
    />
  );
}
