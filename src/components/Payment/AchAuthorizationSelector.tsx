"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { AchStandardEntryClass } from "@/types/enums/AchStandardEntryClass";
import { AchStandardEntryClassTitle } from "@/types/enums/AchStandardEntryClassTitle";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaFlex,
  VegaFont,
  VegaSelectionTile,
  VegaSelectionTileGroup,
} from "@globalpayments/vega-react";
import { useState } from "react";

export default function AchAuthorizationSelector({
  paymentDataUpdater,
}: {
  paymentDataUpdater: ObjectReducerDispatch<IPaymentForm>;
}) {
  const [sec, setSec] = useState<AchStandardEntryClass | undefined>();

  return (
    <VegaFlex direction="col" gap="size-24">
      <VegaFont color="text-secondary" variant="font-field-label">
        Choose the method you used to obtain authorization from the customer to
        debit their bank account. You must keep this authorization on file for
        your records.
      </VegaFont>
      <VegaSelectionTileGroup
        id="achStandardEntryClass"
        data-vega-form="achStandardEntryClass"
        selectType="radio"
        value={sec?.toString()}
        onVegaChange={(e) => {
          setSec(Number(e.detail));
          paymentDataUpdater({
            type: "change",
            prop: "achStandardEntryClass",
            value: Number(e.detail),
          });
        }}
        required={true}
      >
        <VegaSelectionTile
          id="phoneCall"
          title={AchStandardEntryClassTitle.TEL}
          value={AchStandardEntryClass.TEL.toString()}
        ></VegaSelectionTile>
        <VegaSelectionTile
          id="form"
          title={AchStandardEntryClassTitle.PPD}
          value={AchStandardEntryClass.PPD.toString()}
        ></VegaSelectionTile>
      </VegaSelectionTileGroup>
    </VegaFlex>
  );
}
