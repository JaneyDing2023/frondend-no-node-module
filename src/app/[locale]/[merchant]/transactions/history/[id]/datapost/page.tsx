import { getTransactionDetail } from "@/app/api/TransactionActions";
import TransactionDatapost from "@/components/Transaction/Datapost/TransactionDatapost";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function TransactionDataPostPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const transactionRequest = getTransactionDetail(merchant, id);

  return <TransactionDatapost transactionRequest={transactionRequest} />;
}
