"use client";

import { VegaModal } from "@globalpayments/vega-react";
import PageHeader from "@/components/Common/PageHeader";
import ModalCard from "@/components/ModalCard/ModalCard";
import SuccessCircleCheck from "@/components/images/SuccessCircleCheck";

export default function SuccessModal({
  open,
  headerPrimary,
  headerSecondary,
  cardSubTitle,
  iconAltText,
  footer,
  setClose,
}: {
  open: boolean;
  headerPrimary: string;
  headerSecondary: string;
  cardSubTitle: string;
  iconAltText: string;
  footer: React.ReactElement;
  /**
   * Handler method for when the user clicks on the 'X' button to close the dialog.
   * @returns
   */
  setClose: () => boolean;
}) {
  return (
    <VegaModal
      open={open}
      size={{ L: "40%" }}
      backdrop="static"
      showCloseButton={true}
      handleClose={setClose}
    >
      <div slot="modal-title">
        <PageHeader
          textPrimary={headerPrimary}
          textSecondary={headerSecondary}
        />
      </div>
      <ModalCard
        title="Successful!"
        subTitle={cardSubTitle}
        icon={<SuccessCircleCheck altText={iconAltText} />}
      />
      <div slot="modal-footer">{footer}</div>
    </VegaModal>
  );
}
