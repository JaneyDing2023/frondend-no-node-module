import { getTransactionReversalConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import {
  getReversalType,
  getTransactionDetail,
} from "@/app/api/TransactionActions";
import TransactionReversalHeader from "@/components/Transaction/Reversal/TransactionReversalHeader";
import TransactionReversalPage from "@/components/Transaction/Reversal/TransactionReversalPage";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function ReversalPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const transactionDetailRequest = getTransactionDetail(merchant, id);
  const reversalTypeRequest = getReversalType(merchant, id);
  const merchantConfigurationRequest =
    getTransactionReversalConfigurations(merchant);

  return (
    <TransactionReversalHeader reversalTypeRequest={reversalTypeRequest}>
      <TransactionReversalPage
        merchantConfigurationRequest={merchantConfigurationRequest}
        reversalTypeRequest={reversalTypeRequest}
        transactionDetailRequest={transactionDetailRequest}
      />
    </TransactionReversalHeader>
  );
}
