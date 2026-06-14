import PageHeader from "@/components/Common/PageHeader";
import FailedCircleX from "@/components/images/FailedCircleX";
import ModalCard from "@/components/ModalCard/ModalCard";
import { VegaButton, VegaFlex, VegaModal } from "@globalpayments/vega-react";

export default function NewMessageLimitModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: React.Dispatch<boolean>;
}) {
  return (
    <VegaModal
      backdrop="static"
      open={open}
      onVegaClose={() => {
        setOpen(false);
        return true;
      }}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary="Add Maintenance Message Failed"
          textSecondary='Click "Close" to return to the previous page and save changes.'
        />
      </div>
      <ModalCard
        title="You've hit the limit."
        subTitle="You've used all your language options and can't add any more messages."
        icon={<FailedCircleX altText="Failed Icon" />}
      />
      <div slot="modal-footer">
        <VegaFlex direction="row" justifyContent="end">
          <VegaButton label="Close" onVegaClick={() => setOpen(false)} />
        </VegaFlex>
      </div>
    </VegaModal>
  );
}
