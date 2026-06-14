import BillUploadModal from "@/components/Management/BillUpload/BillUploadModal";
import { MerchantRoute } from "@/types/routes/MerchantRoute";

export default async function BillUploadPage({
  params,
}: {
  params: Promise<MerchantRoute>;
}) {
  const { merchant } = await params;
  return <BillUploadModal merchantName={merchant} />;
}
