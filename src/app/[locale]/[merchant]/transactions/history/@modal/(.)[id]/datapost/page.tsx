import { getTransactionDetail } from "@/app/api/TransactionActions";
import TransactionDatapostModal from "@/components/Transaction/Datapost/TransactionDatapostModal";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function TransactionDataPostPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const transactionRequest = getTransactionDetail(merchant, id);

  return <TransactionDatapostModal transactionRequest={transactionRequest} />;
}
