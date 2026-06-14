import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import { BankInformation } from "@/types/BankInformation";
import { IPaymentForm } from "@/types/IPaymentForm";
import {
  VegaBox,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaInput,
} from "@globalpayments/vega-react";
import { ReactNode, useRef } from "react";
import AccountNumberGroup from "../AccountNumberGroup/AccountNumberGroup";
import AccountTypeInput from "../AccountTypeInput/AccountTypeInput";
import RoutingNumberInput from "../RoutingNumberInput/RoutingNumberInput";

export default function ACHPaymentEntry({
  paymentData,
  bankInformation,
  onlyAllowChecking,
  paymentDataUpdater,
  saveAccountCheckbox,
  routingNumberOnBlurHandler,
}: {
  paymentData: IPaymentForm;
  bankInformation?: BankInformation;
  onlyAllowChecking: boolean;
  paymentDataUpdater: ObjectReducerDispatch<IPaymentForm>;
  routingNumberOnBlurHandler?: VoidFunction;
  saveAccountCheckbox?: ReactNode;
}) {
  const routingNumberRef = useRef<HTMLVegaInputElement>(null);

  const handleRoutingNumberOnBlur = () => {
    if (routingNumberOnBlurHandler && routingNumberRef.current?.isValid) {
      routingNumberOnBlurHandler();
    }
  };

  return (
    <>
      <VegaGrid column={2} gap="size-16">
        <VegaBox gridColumn="1 / span 2">
          <VegaInput
            id="nameOnAccount"
            data-vega-form="nameOnAccount"
            label="Name on Account"
            maxLength={50}
            required={true}
            value={paymentData.nameOnAccount ?? ""}
            onVegaChange={(e) =>
              paymentDataUpdater({
                type: "change",
                prop: "nameOnAccount",
                value: e.detail,
              })
            }
          />
        </VegaBox>
        <VegaBox gridColumn="1">
          <AccountTypeInput
            id="accountType"
            data-vega-form="accountType"
            label="Account Type"
            required={true}
            onlyAllowChecking={onlyAllowChecking}
            value={paymentData.accountType ?? ""}
            onVegaChange={(e) =>
              paymentDataUpdater({
                type: "change",
                prop: "accountType",
                value: e.detail as string,
              })
            }
          />
        </VegaBox>
        <VegaBox gridColumn="2">
          <RoutingNumberInput
            accountType={paymentData.accountType}
            required={true}
            innerRef={routingNumberRef}
            onVegaBlur={handleRoutingNumberOnBlur}
            value={paymentData.routingNumber ?? ""}
            onVegaChange={(e) =>
              paymentDataUpdater({
                type: "change",
                prop: "routingNumber",
                value: e.detail as string,
              })
            }
          />
        </VegaBox>
        <AccountNumberGroup
          accountNumber={paymentData.accountNumber?.toString()}
          accountType={paymentData.accountType}
          onAccountNumberChange={(value) =>
            paymentDataUpdater({
              type: "change",
              prop: "accountNumber",
              value,
            })
          }
          confirmAccountNumber={paymentData.confirmAccountNumber?.toString()}
          onConfirmAccountNumberChange={(value) =>
            paymentDataUpdater({
              type: "change",
              prop: "confirmAccountNumber",
              value,
            })
          }
        />
        {saveAccountCheckbox ? (
          <VegaBox gridColumn="1 / span 2">{saveAccountCheckbox}</VegaBox>
        ) : null}
      </VegaGrid>
      {bankInformation ? (
        <VegaCard
          variant="border"
          padding="size-16"
          margin={{ top: "size-24" }}
        >
          <VegaFlex direction="col">
            <VegaBox margin={{ bottom: "size-8" }}>
              <VegaFont variant="font-field-label-em" color="text-primary">
                {bankInformation.bankName}
              </VegaFont>
            </VegaBox>
            <VegaFont variant="font-field-value">
              {bankInformation.address}
            </VegaFont>
            <VegaFont variant="font-field-value">
              {`${bankInformation.city}, ${bankInformation.state}, ${bankInformation.zipcode}`}
            </VegaFont>
            <VegaFont variant="font-field-value">
              {bankInformation.phoneNumber}
            </VegaFont>
          </VegaFlex>
        </VegaCard>
      ) : null}
    </>
  );
}
