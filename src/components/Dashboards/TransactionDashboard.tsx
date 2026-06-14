import { getMerchantMultiBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import { getUserGroup } from "@/app/api/UserGroupActions";
import getApiAuthorizationDetails from "@/helperFunctions/getApiAuthorizationDetails";
import getEffectiveUserProfile from "@/helperFunctions/getEffectiveUserProfile";
import BillDataProvider from "@/providers/BillDataProvider";
import ErrorCard from "../ErrorCard/ErrorCard";
import QuickAction from "../QuickActions/QuickAction";
import { QuickActionsGroup } from "../QuickActions/QuickActionsGroup";
import {
  FutureDatedTransactionsQuickAction,
  TransactionHistoryQuickAction,
} from "../QuickActions/Transactions";
import BillingQuickActionIcon from "../QuickActions/Transactions/BillingQuickActionIcon";

export default async function TransactionDashboard({
  merchant,
}: {
  merchant: string;
}) {
  const configResponse = await getMerchantMultiBillConfiguration(merchant);
  const { session, store } = await getApiAuthorizationDetails();
  const profile = getEffectiveUserProfile(store, session);
  const userGroup = await getUserGroup(profile?.userGroupId ?? 0);

  if (configResponse.isSuccessful && userGroup.isSuccessful) {
    const segment = configResponse.merchantConfigValues.isAcceptingBlindPayments
      ? configResponse.merchantConfigValues.multipleBillPaymentsAllowed
        ? "billentry/multiple"
        : "billentry/single"
      : "search";

    return (
      <BillDataProvider>
        <QuickActionsGroup title="Transactions">
          {!userGroup.group.preventVirtualTerminalAccess ? (
            <QuickAction
              description="Pay outstanding bills."
              label="Billing"
              href={`/${merchant}/transactions/${userGroup.group.requireMerchantSelection ? "merchantselection" : segment}`}
            >
              <BillingQuickActionIcon />
            </QuickAction>
          ) : null}

          {configResponse.merchantConfigValues.futureDatedPaymentsAllowed &&
          !userGroup.group.preventVirtualTerminalAccess ? (
            <FutureDatedTransactionsQuickAction merchant={merchant} />
          ) : null}
          <TransactionHistoryQuickAction merchant={merchant} />
        </QuickActionsGroup>
      </BillDataProvider>
    );
  } else {
    return (
      <BillDataProvider>
        <QuickActionsGroup title="Transactions">
          <ErrorCard message="Unable to load user or merchant configurations" />
        </QuickActionsGroup>
      </BillDataProvider>
    );
  }
}
