import { getMerchantPaymentConfigurations } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import PaymentSummary from "@/components/Payment/PaymentSummary";

export default async function PaymentSummaryPage({
  params,
}: {
  params: Promise<{ merchant: string }>;
}) {
  const resolvedParams = await params;

  const configurationResponse = await getMerchantPaymentConfigurations(
    resolvedParams.merchant
  );

  if (configurationResponse.isSuccessful) {
    return (
      <PaymentSummary
        merchantName={resolvedParams.merchant}
        merchantConfigurations={configurationResponse.merchantConfigValues}
      />
    );
  } else {
    throw new Error("Unable to load merchant configurations");
  }
}
