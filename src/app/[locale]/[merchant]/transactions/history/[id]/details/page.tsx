import {
  getReceipt,
  getReversalType,
  getTransactionDetail,
} from "@/app/api/TransactionActions";
import TransactionDetails from "@/components/Transaction/Details/TransactionDetails";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import { Role } from "@/types/enums/Role";
import { TransactionRoute } from "@/types/routes/TransactionRoute";

export default async function TransactionDetailsPage({
  params,
}: {
  params: Promise<TransactionRoute>;
}) {
  const { merchant, id } = await params;
  const { session, store } = await getApiAuthorizationDetails();
  const transactionDetailRequest = getTransactionDetail(merchant, id);
  const reversalTypeRequest = getReversalType(merchant, id);
  const receiptRequest = getReceipt(merchant, Number(id));
  const profile = getEffectiveUserProfile(store, session);

  return (
    <TransactionDetails
      transactionDetailRequest={transactionDetailRequest}
      reversalTypeRequest={reversalTypeRequest}
      receiptRequest={receiptRequest}
      userRole={profile?.role ?? Role.None}
    />
  );
}
