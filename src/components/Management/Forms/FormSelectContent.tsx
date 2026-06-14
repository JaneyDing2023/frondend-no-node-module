"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageHeaderWithBackButton from "@/components/Common/PageHeaderWithBackButton";
import FormViewer from "@/components/Management/Forms/FormViewer";
import { useFormOptions } from "@/hooks/useFormOptions";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { IMerchantBillTypeBase } from "@/types/billTypes";
import { IMerchantPaymentPlanConfiguration } from "@/types/configurations/IMerchantPaymentPlanConfiguration";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { SelectSourceItem, VegaNotify } from "@globalpayments/vega";
import {
  VegaBox,
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaInputSelect,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import { useParams, useRouter } from "next/navigation";
import { add, equals, find, isEmpty, not, propEq, take } from "ramda";
import { useEffect, useRef, useState } from "react";

const steps = ["Select Form", "View Form"];

const findBillTypeById = (billTypes: IMerchantBillTypeBase[], id: number) =>
  find<IMerchantBillTypeBase>(propEq(id, "billTypeId"))(billTypes);

const notify = (title: string, message: string) => {
  VegaNotify.open({ title, duration: 0, message, type: "error" });
};

export default function FormSelectContent({
  merchantConfigurations,
  billTypes,
  recurringPaymentDisplayName,
}: {
  merchantConfigurations: IMerchantPaymentPlanConfiguration;
  billTypes: IMerchantBillTypeBase[];
  recurringPaymentDisplayName: string;
}) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [header, setHeader] = useState("");
  const [subHeader, setSubHeader] = useState("");
  const [step, setStep] = useState(0);
  const { push } = useRouter();
  const params = useParams<MerchantRoute>();
  const formSelect = useRef<HTMLVegaFormElement>(null);
  const [billTypeOptions] = useState<SelectSourceItem[]>(() =>
    billTypes.map((b) => ({ id: b.billTypeId.toString(), displayName: b.name }))
  );
  const [selectedBillType, setSelectedBillType] =
    useState<IMerchantBillTypeBase>();
  const formTypeOptions = useFormOptions(
    merchantConfigurations.allowPaymentPlans,
    merchantConfigurations.allowRecurringPayments,
    recurringPaymentDisplayName
  );
  const [selectedFormType, setSelectedFormType] = useState<
    PaymentPlanType | undefined
  >(() =>
    formTypeOptions.length === 1 ? Number(formTypeOptions[0].id) : undefined
  );
  const planTypeName = usePaymentPlanTypeToName(
    selectedFormType,
    recurringPaymentDisplayName
  );

  useEffect(() => {
    setCompletedSteps(take(add(1, step), steps));
  }, [step]);

  useEffect(() => {
    switch (step) {
      case 0:
        setHeader("Select Form");
        setSubHeader(
          "Select the form and bill type that you would like to view."
        );
        break;
      case 1:
        setHeader("Form Viewer");
        setSubHeader(
          "You may view your form in a PDF reader or print it out on a printer."
        );
    }
  }, [step, setHeader, setSubHeader]);

  const handleCancel = () => {
    push(`/${params.merchant}/management/`);
  };

  const handleSubmit = () => {
    setStep(1);
  };

  useEffect(() => {
    if (
      merchantConfigurations.allowPaymentPlans &&
      isEmpty(merchantConfigurations.paymentPlanContractTemplateID)
    ) {
      notify("Missing Configuration", "Missing Payment Plan Contract Template");
    }
    if (
      merchantConfigurations.allowRecurringPayments &&
      isEmpty(merchantConfigurations.recurringPaymentContractTemplateID)
    ) {
      notify(
        "Missing Configuration",
        `Missing ${recurringPaymentDisplayName || "Recurring Payment"} Contract Template`
      );
    }
  }, [
    merchantConfigurations.allowPaymentPlans,
    merchantConfigurations.allowRecurringPayments,
    merchantConfigurations.paymentPlanContractTemplateID,
    merchantConfigurations.recurringPaymentContractTemplateID,
    recurringPaymentDisplayName,
  ]);

  return (
    <>
      <PageHeaderWithBackButton
        textPrimary={header}
        textSecondary={subHeader}
        onClick={handleCancel}
      />
      <VegaCard padding={{ x: "size-32", y: "size-24" }}>
        <VegaFlex direction="col" gap="size-12">
          <VegaProgressTracker
            canClickStep={false}
            direction="horizontal"
            current={step}
            completedSteps={completedSteps}
            steps={steps}
          />
          {step === 0 ? (
            <VegaForm
              ref={formSelect}
              data-vega-form="formSelect"
              onVegaFormSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
            >
              <VegaFlex direction="col" gap="size-16" justifyContent="start">
                <VegaCard padding="size-24" variant="border">
                  <VegaFlex direction="col" gap="size-16">
                    <VegaFont
                      variant="font-h5"
                      color="text-primary"
                      textAlign="start"
                    >
                      Form Details
                    </VegaFont>
                    <VegaFlex direction="col" gap="size-16">
                      <VegaBox>
                        <VegaFont variant="font-field-label-em">Form</VegaFont>
                      </VegaBox>
                      <VegaInputSelect
                        id="formType"
                        data-vega-form="formType"
                        placeholder="-Select-"
                        autoValidation={true}
                        required={true}
                        source={formTypeOptions}
                        selectType="single"
                        value={selectedFormType?.toString() ?? ""}
                        onVegaChange={async (e) => {
                          if (not(equals(e.detail, ""))) {
                            setSelectedFormType(Number(e.detail));
                          }
                        }}
                        vegaDropdownProps={{ resettable: true }}
                      />

                      <VegaBox>
                        <VegaFont variant="font-field-label-em">
                          Bill Type
                        </VegaFont>
                      </VegaBox>
                      <VegaInputSelect
                        id="billType"
                        data-vega-form="billType"
                        placeholder="-Select-"
                        autoValidation={true}
                        required={true}
                        source={billTypeOptions}
                        selectType="single"
                        vegaDropdownProps={{ resettable: true }}
                        onVegaChange={async (e) => {
                          if (not(equals(e.detail, ""))) {
                            const billType = findBillTypeById(
                              billTypes,
                              Number(e.detail as string)
                            );
                            setSelectedBillType(billType);
                          }
                        }}
                      />
                    </VegaFlex>
                  </VegaFlex>
                </VegaCard>
                <VegaFlex gap="size-12" justifyContent="end">
                  <VegaButton
                    label="Next"
                    icon="fa-solid fa-chevron-right"
                    iconAlign="right"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaForm>
          ) : null}
          {step === 1 && selectedBillType && selectedFormType ? (
            <FormViewer
              billTypeName={selectedBillType.name}
              planType={selectedFormType}
              recurringPaymentDisplayName={recurringPaymentDisplayName}
              onClose={() => setStep(0)}
              header={
                <PageHeader
                  textPrimary={`${planTypeName} Authorization Form`}
                  textSecondary=""
                />
              }
            />
          ) : null}
        </VegaFlex>
      </VegaCard>
    </>
  );
}
