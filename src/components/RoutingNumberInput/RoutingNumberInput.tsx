"use client";

import { AccountType } from "@/types/enums/AccountType";
import {
  VegaButtonCircle,
  VegaInput,
  VegaPopover,
} from "@globalpayments/vega-react";
import SampleCheck from "../images/SampleCheck";
import SampleCheckBusiness from "../images/SampleCheckBusiness";
import { RoutingNumberInputProps } from "./RoutingNumberInput.types";
import { validateRoutingNumber } from "./ValidateRoutingNumber";

export default function RoutingNumberInput(props: RoutingNumberInputProps) {
  return (
    <VegaInput
      {...props}
      id="routingNumber"
      data-vega-form="routingNumber"
      label="Routing Number"
      prefixIcon="help"
      minLength={9}
      maxLength={9}
      ref={props.innerRef}
      maskConfig={{
        type: "custom",
        trigger: "blur",
        options: {
          mask: "XXXXX9999",
          slot: "9",
          accept: /\d/,
          insertMode: false,
          triggerAtInit: true,
        },
      }}
      validationRules={[validateRoutingNumber]}
    >
      <VegaPopover slot="prefix-icon" trigger="hover">
        <VegaButtonCircle
          slot="popover-content"
          size="extra-small"
          icon="fa-regular fa-circle-question"
          variant="icon-only"
        />
        <div slot="popover">
          {props.accountType === AccountType.BusinessChecking ? (
            <SampleCheckBusiness />
          ) : (
            <SampleCheck />
          )}
        </div>
      </VegaPopover>
    </VegaInput>
  );
}
