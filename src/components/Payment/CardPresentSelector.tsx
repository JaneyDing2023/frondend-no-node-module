"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaFlex,
  VegaFont,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { useState } from "react";

export default function CardPresentSelector({
  onSecurityCodeRequiredChange,
  paymentDataUpdater,
}: {
  onSecurityCodeRequiredChange?: (value: boolean) => void;
  paymentDataUpdater: ObjectReducerDispatch<IPaymentForm>;
}) {
  const [cardPresent, setCardPresent] = useState("");

  return (
    <VegaFlex direction="col" gap="size-24">
      <VegaFont color="text-secondary" variant="font-field-label">
        For a Card Present transaction, you have the physical card and can
        verify it belongs to this customer. If the card is Not Present,
        we&apos;ll need to gather more security information to protect this
        payment.
      </VegaFont>
      <VegaSelectionTileGroup
        id="isCardPresent"
        data-vega-form="cardPresent"
        selectType="radio"
        value={cardPresent}
        onVegaChange={(e) => {
          setCardPresent(e.detail);
          paymentDataUpdater({
            type: "change",
            prop: "isCardPresent",
            value: e.detail === "true",
          });
          if (onSecurityCodeRequiredChange) {
            onSecurityCodeRequiredChange(e.detail === "true");
          }
        }}
        required={true}
      >
        <VegaSelectionTile
          id="present"
          title="Card Present"
          prefixIcon="fas fa-check"
          value="true"
        ></VegaSelectionTile>
        <VegaSelectionTile
          id="notPresent"
          title="Card Not Present"
          prefixIcon="fas fa-xmark"
          value="false"
        ></VegaSelectionTile>
      </VegaSelectionTileGroup>
    </VegaFlex>
  );
}
