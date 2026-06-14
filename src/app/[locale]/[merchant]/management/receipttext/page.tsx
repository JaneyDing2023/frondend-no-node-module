import { getMerchantReceiptTextConfiguration } from "@/app/api/merchantConfigurations/MerchantConfigurationActions";
import ReceiptText from "@/components/Management/ReceiptText/ReceiptText";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function ReceiptTextPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  const request = getMerchantReceiptTextConfiguration(merchant);

  return <ReceiptText request={request} />;
}
