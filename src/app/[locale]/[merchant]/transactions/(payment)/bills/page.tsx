import { getMerchantBillConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import AddNewBill from "@/components/ManageBills/AddNewBill";
import ManageBills from "@/components/ManageBills/ManageBills";
import { redirect } from "@/i18n/navigation";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { not } from "ramda";

export default async function TransactionManualBillsPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const resolvedParams = await params;
  const configs = await getMerchantBillConfiguration(resolvedParams.merchant);

  if (
    configs.isSuccessful &&
    (not(configs.merchantConfigValues.isAcceptingBlindPayments) ||
      configs.merchantConfigValues.multipleBillPaymentsAllowed)
  ) {
    return (
      <ManageBills merchantConfigurations={configs.merchantConfigValues}>
        <AddNewBill />
      </ManageBills>
    );
  } else {
    redirect({
      href: `/${resolvedParams.merchant}/transactions`,
      locale: resolvedParams.locale,
    });
  }
}
