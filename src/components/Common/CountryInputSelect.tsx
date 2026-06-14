"use client";

import useCountryNames from "@/hooks/useCountryNames";
import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { IBillingInformation } from "@/types/IBillingInformation";
import { ICustomer } from "@/types/ICustomer";
import { IPaymentForm } from "@/types/IPaymentForm";
import { VegaInputSelect } from "@globalpayments/vega-react";

export default function CountryInputSelect({
  updater,
  defaultValue,
  isResettable = false,
}: {
  updater?:
    | ObjectReducerDispatch<IBillingInformation>
    | ObjectReducerDispatch<ICustomer>
    | ObjectReducerDispatch<IPaymentForm>;
  defaultValue: string;
  isResettable?: boolean;
}) {
  const [countries] = useCountryNames();

  return (
    <VegaInputSelect
      vegaDropdownProps={{
        resettable: isResettable,
      }}
      value={defaultValue}
      id="country"
      data-vega-form="country"
      label="Country"
      required={true}
      placeholder="--"
      autoValidation={true}
      source={countries}
      onVegaChange={(e) => {
        updater?.({
          type: "evolve",
          partial: {
            country: e.detail as string,
            state: "",
          },
        });
      }}
    />
  );
}
