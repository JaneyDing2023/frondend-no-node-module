"use client";

import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import useStateNames from "@/hooks/useStateNames";
import { IBillingInformation } from "@/types/IBillingInformation";
import { ICustomer } from "@/types/ICustomer";
import { IPaymentForm } from "@/types/IPaymentForm";
import { VegaInput, VegaInputSelect } from "@globalpayments/vega-react";
import { equals } from "ramda";

export default function StateInputSelect({
  updater,
  required,
  defaultValue,
  country,
  isResettable = false,
}: {
  updater?:
    | ObjectReducerDispatch<IBillingInformation>
    | ObjectReducerDispatch<ICustomer>
    | ObjectReducerDispatch<IPaymentForm>;
  required: boolean;
  defaultValue: string;
  country: string;
  isResettable?: boolean;
}) {
  const [states, , getStateKey] = useStateNames();
  return (
    <>
      {equals(country, "US") ? (
        <VegaInputSelect
          vegaDropdownProps={{
            resettable: isResettable,
          }}
          id="state"
          data-vega-form="state"
          label="State"
          placeholder="-Select-"
          autoValidation={true}
          required={required}
          value={getStateKey(defaultValue)}
          source={states}
          onVegaChange={(e) =>
            updater?.({
              type: "change",
              prop: "state",
              value: e.detail as string,
            })
          }
        />
      ) : (
        <VegaInput
          id="state"
          data-vega-form="state"
          label="State"
          autoValidation={true}
          required={required}
          value={getStateKey(defaultValue)}
          onVegaChange={(e) =>
            updater?.({
              type: "change",
              prop: "state",
              value: e.detail as string,
            })
          }
        />
      )}
    </>
  );
}
