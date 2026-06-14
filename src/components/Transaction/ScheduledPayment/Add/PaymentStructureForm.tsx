"use client";

import CardDetail from "@/components/Common/CardDetail";
import PageCard from "@/components/Page/PageCard";
import useObjectReducer from "@/hooks/useObjectReducer";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { IMerchantPaymentPlanConfiguration } from "@/types/configurations";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import { IUserGroup } from "@/types/UserGroup.types";
import { SelectSourceItem } from "@globalpayments/vega";
import {
  VegaButton,
  VegaCard,
  VegaDatePicker,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInput,
  VegaInputNumeric,
  VegaInputSelect,
} from "@globalpayments/vega-react";
import { add, addDays, format } from "date-fns";
import { useFormatter } from "next-intl";
import { and, equals } from "ramda";
import { useMemo, useRef } from "react";
import { IScheduledPaymentStructure } from "./SetupPage.types";

const calculatePaymentAmount = (
  totalPaymentAmount: number = 0,
  numberOfPayments: number = 0
): { paymentAmount: number; finalPaymentAmount: number } => {
  if (numberOfPayments <= 0) {
    return { paymentAmount: 0, finalPaymentAmount: 0 };
  }

  let paymentAmount = Number(
    (totalPaymentAmount / numberOfPayments).toFixed(2)
  );
  let finalPaymentAmount = Number(
    (totalPaymentAmount - paymentAmount * (numberOfPayments - 1)).toFixed(2)
  );

  if (finalPaymentAmount > 0) {
    return { paymentAmount, finalPaymentAmount };
  } else {
    while (paymentAmount > 0.02 && finalPaymentAmount < 0) {
      paymentAmount -= 0.01;
      finalPaymentAmount =
        totalPaymentAmount - paymentAmount * (numberOfPayments - 1);
    }
    return { paymentAmount, finalPaymentAmount };
  }
};

const calculateLastPaymentDate = (
  scheduleType: PaymentPlanScheduleType,
  firstPaymentDate?: string,
  numberOfPayments?: number,
  secondPaymentDate?: string
) => {
  if (
    !firstPaymentDate ||
    !numberOfPayments ||
    and(
      equals(scheduleType, PaymentPlanScheduleType.SemiMonthly),
      !secondPaymentDate
    )
  ) {
    return "";
  }

  const adjustedNumberOfPayments =
    numberOfPayments > 0 ? numberOfPayments - 1 : 0;

  switch (scheduleType) {
    case PaymentPlanScheduleType.Weekly:
      return add(firstPaymentDate, {
        weeks: adjustedNumberOfPayments,
      }).toString();
    case PaymentPlanScheduleType.BiWeekly:
      return add(firstPaymentDate, {
        weeks: adjustedNumberOfPayments * 2,
      }).toString();
    case PaymentPlanScheduleType.Monthly:
      return add(firstPaymentDate, {
        months: adjustedNumberOfPayments,
      }).toString();
    case PaymentPlanScheduleType.SemiMonthly:
      if (numberOfPayments % 2 === 0) {
        return add(secondPaymentDate!, {
          months: Math.trunc(adjustedNumberOfPayments / 2),
        }).toString();
      } else {
        return add(firstPaymentDate, {
          months: Math.trunc(numberOfPayments / 2),
        }).toString();
      }
    case PaymentPlanScheduleType.BiMonthly:
      return add(firstPaymentDate, {
        months: adjustedNumberOfPayments * 2,
      }).toString();
    case PaymentPlanScheduleType.Quarterly:
      return add(firstPaymentDate, {
        months: adjustedNumberOfPayments * 3,
      }).toString();
    case PaymentPlanScheduleType.SemiAnnually:
      return add(firstPaymentDate, {
        months: adjustedNumberOfPayments * 6,
      }).toString();
    case PaymentPlanScheduleType.Annually:
      return add(firstPaymentDate, {
        years: adjustedNumberOfPayments,
      }).toString();
    default:
      return "";
  }
};

export default function PaymentStructureForm({
  defaultStructure,
  merchantConfigurations,
  userGroup,
  onSubmit,
  setStep,
}: {
  defaultStructure?: IScheduledPaymentStructure;
  merchantConfigurations: IMerchantPaymentPlanConfiguration;
  userGroup: IUserGroup;
  setStep: (step: number) => void;
  onSubmit: (structure: IScheduledPaymentStructure) => void;
}) {
  const [structure, setStructure] =
    useObjectReducer<IScheduledPaymentStructure>(
      (defaultStructure ?? {}) as IScheduledPaymentStructure
    );
  const recurringPaymentName = usePaymentPlanTypeToName(
    PaymentPlanType.RecurringPayment,
    userGroup.recurringPaymentDisplayName
  );
  const paymentTypeOptions = useMemo(() => {
    return [
      merchantConfigurations.allowPaymentPlans
        ? {
            id: PaymentPlanType.PaymentPlan.toString(),
            displayName: "Payment Plan",
          }
        : null,
      merchantConfigurations.allowRecurringPayments
        ? {
            id: PaymentPlanType.RecurringPayment.toString(),
            displayName: recurringPaymentName,
          }
        : null,
    ].filter(Boolean) as SelectSourceItem[];
  }, [
    merchantConfigurations.allowPaymentPlans,
    merchantConfigurations.allowRecurringPayments,
    recurringPaymentName,
  ]);
  const scheduleTypeOptions = useMemo(() => {
    const options = [
      {
        id: PaymentPlanScheduleType.Monthly.toString(),
        displayName: "Monthly",
      },
    ];
    if (merchantConfigurations.allowExpandedPaymentScheduling) {
      return options.concat([
        {
          id: PaymentPlanScheduleType.Weekly.toString(),
          displayName: "Weekly",
        },
        {
          id: PaymentPlanScheduleType.BiWeekly.toString(),
          displayName: "Bi-Weekly",
        },
        {
          id: PaymentPlanScheduleType.SemiMonthly.toString(),
          displayName: "Semi-Monthly",
        },
        {
          id: PaymentPlanScheduleType.BiMonthly.toString(),
          displayName: "Bi-Monthly",
        },
        {
          id: PaymentPlanScheduleType.Quarterly.toString(),
          displayName: "Quarterly",
        },
        {
          id: PaymentPlanScheduleType.SemiAnnually.toString(),
          displayName: "Semi-Annually",
        },
        {
          id: PaymentPlanScheduleType.Annually.toString(),
          displayName: "Annually",
        },
      ]);
    }

    return options;
  }, [merchantConfigurations.allowExpandedPaymentScheduling]);

  const formRef = useRef<HTMLVegaFormElement>(null);
  const formatter = useFormatter();

  return (
    <>
      <VegaForm
        data-vega-form="payment-structure-form"
        onVegaFormSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            ...structure,
            numberOfPayments:
              structure.planEnding === "open"
                ? structure.scheduleType === PaymentPlanScheduleType.SemiMonthly
                  ? 2 //add instances for first and second payment dates
                  : 1 //add single instance for first payment date
                : structure.numberOfPayments,
          });
        }}
        ref={formRef}
        disableBlurValidation={true}
      >
        <VegaFlex direction="col" gap="size-24">
          <PageCard
            variant="border"
            header="Scheduled Payment Type"
            headerVariant="font-h5"
          >
            <VegaInputSelect
              label="Scheduled Payment Type"
              id="payment-type"
              data-vega-form="payment-type"
              required={true}
              source={paymentTypeOptions}
              value={structure.scheduledPaymentType?.toString() ?? ""}
              vegaDropdownProps={{
                searchable: false,
              }}
              onVegaChange={(e) =>
                setStructure({
                  type: "reset",
                  partial: {
                    scheduledPaymentType: Number(e.detail as string),
                    authorizationType: structure.authorizationType,
                  },
                })
              }
            />
          </PageCard>
          {structure.scheduledPaymentType === PaymentPlanType.PaymentPlan ? (
            <PageCard
              variant="border"
              header="Payment Plan Details"
              headerVariant="font-h6"
            >
              <VegaGrid column={2} gap="size-16">
                <VegaInput
                  label="Total Plan Amount"
                  id="payment-amount"
                  data-vega-form="payment-amount"
                  prefixIcon="fa-solid fa-dollar-sign"
                  type="number"
                  maskConfig={{
                    type: "number",
                    options: {
                      precision: 2,
                    },
                  }}
                  required={true}
                  min={0.01}
                  max={100000000}
                  value={structure.amount?.toString() ?? ""}
                  onVegaChange={(e) => {
                    const { paymentAmount, finalPaymentAmount } =
                      calculatePaymentAmount(
                        Number(e.detail),
                        structure.numberOfPayments || 0
                      );
                    setStructure({
                      type: "evolve",
                      partial: {
                        amount: e.detail,
                        paymentAmount: paymentAmount.toString(),
                        finalPaymentAmount: finalPaymentAmount,
                      },
                    });
                  }}
                />
                <VegaInputNumeric
                  id="number-of-payments"
                  data-vega-form="number-of-payments"
                  label="Number of Payments"
                  required={true}
                  value={structure.numberOfPayments?.toString() ?? ""}
                  integerOnly={true}
                  min={1}
                  max={360}
                  onVegaChange={(e) => {
                    const { paymentAmount, finalPaymentAmount } =
                      calculatePaymentAmount(
                        Number(structure.amount) || 0,
                        Number(e.detail) || 0
                      );
                    const lastPaymentDate = calculateLastPaymentDate(
                      structure.scheduleType!,
                      structure.firstPaymentDate,
                      Number(e.detail) || 0,
                      structure.secondPaymentDate
                    );

                    setStructure({
                      type: "evolve",
                      partial: {
                        numberOfPayments: e.detail,
                        paymentAmount: paymentAmount.toString(),
                        finalPaymentAmount,
                        endDate: lastPaymentDate,
                      },
                    });
                  }}
                />
                <VegaInputSelect
                  label="Payment Schedule"
                  id="payment-schedule"
                  data-vega-form="payment-schedule"
                  required={true}
                  vegaDropdownProps={{ searchable: false }}
                  source={scheduleTypeOptions}
                  value={structure.scheduleType?.toString() ?? ""}
                  onVegaChange={(e) => {
                    const lastPaymentDate = calculateLastPaymentDate(
                      Number(e.detail as string),
                      structure.firstPaymentDate,
                      structure.numberOfPayments || 0,
                      structure.secondPaymentDate
                    );

                    setStructure({
                      type: "evolve",
                      partial: {
                        scheduleType: Number(e.detail as string),
                        endDate: lastPaymentDate,
                      },
                    });
                  }}
                />
                <VegaDatePicker
                  label="First Payment Date"
                  id="first-payment-date"
                  data-vega-form="first-payment-date"
                  required={true}
                  value={structure.firstPaymentDate ?? ""}
                  format="MM-DD-YYYY"
                  minDate={format(addDays(new Date(), 1), "MM-dd-yyyy")}
                  onVegaChange={(e) => {
                    const lastPaymentDate = calculateLastPaymentDate(
                      structure.scheduleType ??
                        PaymentPlanScheduleType.Unassigned,
                      e.detail as string,
                      structure.numberOfPayments || 0,
                      structure.secondPaymentDate
                    );
                    setStructure({
                      type: "evolve",
                      partial: {
                        firstPaymentDate: e.detail as string,
                        endDate: lastPaymentDate,
                      },
                    });
                  }}
                />
                <div></div>
                {structure.scheduleType ===
                PaymentPlanScheduleType.SemiMonthly ? (
                  <VegaDatePicker
                    label="Second Payment Date"
                    id="second-payment-date"
                    data-vega-form="second-payment-date"
                    required={true}
                    value={
                      structure.secondPaymentDate ??
                      (structure.firstPaymentDate
                        ? add(structure.firstPaymentDate, {
                            days: 14,
                          }).toString()
                        : "")
                    }
                    format="MM-DD-YYYY"
                    minDate={addDays(
                      structure.firstPaymentDate || new Date(),
                      1
                    ).toString()}
                    onVegaChange={(e) => {
                      const lastPaymentDate = calculateLastPaymentDate(
                        structure.scheduleType ??
                          PaymentPlanScheduleType.Unassigned,
                        structure.firstPaymentDate,
                        structure.numberOfPayments || 0,
                        e.detail as string
                      );
                      setStructure({
                        type: "evolve",
                        partial: {
                          secondPaymentDate: e.detail as string,
                          endDate: lastPaymentDate,
                        },
                      });
                    }}
                  />
                ) : null}
              </VegaGrid>
              <VegaCard
                variant="border"
                padding={{ x: "size-32", y: "size-16" }}
                backgroundColor="bg-page"
              >
                <VegaGrid column={3} gap="size-16">
                  <CardDetail
                    textPrimary="Payment Amount"
                    textSecondary={formatter.number(
                      Number(structure.paymentAmount) || 0,
                      {
                        style: "currency",
                        currency: "USD",
                      }
                    )}
                  />
                  <VegaFlex justifyContent="center">
                    <CardDetail
                      textPrimary="Final Payment Amount"
                      textSecondary={formatter.number(
                        structure.finalPaymentAmount || 0,
                        {
                          style: "currency",
                          currency: "USD",
                        }
                      )}
                    />
                  </VegaFlex>
                  <VegaFlex justifyContent="end">
                    <CardDetail
                      textPrimary="Last Payment Date"
                      textSecondary={
                        structure.endDate
                          ? format(structure.endDate, "MM-dd-yyyy")
                          : ""
                      }
                    />
                  </VegaFlex>
                </VegaGrid>
              </VegaCard>
            </PageCard>
          ) : null}
          {structure.scheduledPaymentType ===
          PaymentPlanType.RecurringPayment ? (
            <PageCard
              variant="border"
              header="Recurring Payment Details"
              headerVariant="font-h6"
            >
              <VegaGrid column={2} gap="size-16">
                <VegaInput
                  label="Payment Amount"
                  id="payment-amount"
                  data-vega-form="payment-amount"
                  type="number"
                  prefixIcon="fa-solid fa-dollar-sign"
                  maskConfig={{
                    type: "number",
                    options: {
                      precision: 2,
                    },
                  }}
                  required={true}
                  min={0.01}
                  max={100000000}
                  value={structure.paymentAmount?.toString() ?? ""}
                  onVegaChange={(e) =>
                    setStructure({
                      type: "evolve",
                      partial: {
                        paymentAmount: e.detail,
                        finalPaymentAmount: Number(e.detail),
                      },
                    })
                  }
                />
                <VegaInputSelect
                  label="Payment Schedule"
                  id="payment-schedule"
                  data-vega-form="payment-schedule"
                  required={true}
                  vegaDropdownProps={{ searchable: false }}
                  source={scheduleTypeOptions}
                  value={structure.scheduleType?.toString() ?? ""}
                  onVegaChange={(e) =>
                    setStructure({
                      type: "change",
                      prop: "scheduleType",
                      value: Number(e.detail as string),
                    })
                  }
                />
                <VegaDatePicker
                  label="First Payment Date"
                  id="first-payment-date"
                  data-vega-form="first-payment-date"
                  required={true}
                  value={structure.firstPaymentDate ?? ""}
                  format="MM-DD-YYYY"
                  minDate={format(addDays(new Date(), 1), "MM-dd-yyyy")}
                  onVegaChange={(e) =>
                    setStructure({
                      type: "change",
                      prop: "firstPaymentDate",
                      value: e.detail as string,
                    })
                  }
                />
                {structure.scheduleType ===
                PaymentPlanScheduleType.SemiMonthly ? (
                  <VegaDatePicker
                    label="Second Payment Date"
                    id="second-payment-date"
                    data-vega-form="second-payment-date"
                    required={true}
                    value={
                      structure.secondPaymentDate ??
                      (structure.firstPaymentDate
                        ? add(structure.firstPaymentDate, {
                            days: 14,
                          }).toString()
                        : "")
                    }
                    format="MM-DD-YYYY"
                    minDate={addDays(
                      structure.firstPaymentDate || new Date(),
                      1
                    ).toString()}
                    onVegaChange={(e) => {
                      const lastPaymentDate = calculateLastPaymentDate(
                        structure.scheduleType ??
                          PaymentPlanScheduleType.Unassigned,
                        structure.firstPaymentDate,
                        structure.numberOfPayments || 0,
                        e.detail as string
                      );
                      setStructure({
                        type: "evolve",
                        partial: {
                          secondPaymentDate: e.detail as string,
                          endDate: lastPaymentDate,
                        },
                      });
                    }}
                  />
                ) : null}
              </VegaGrid>
              <VegaGrid column={2} gap="size-16">
                <VegaInputSelect
                  label="Plan Ending"
                  id="plan-ending"
                  data-vega-form="plan-ending"
                  required={true}
                  source={[
                    { id: "open", displayName: "When I cancel" },
                    { id: "dateEnding", displayName: "On a specific date" },
                    {
                      id: "numberOfPayments",
                      displayName: "After n number of payments",
                    },
                  ]}
                  value={structure.planEnding}
                  vegaDropdownProps={{
                    searchable: false,
                  }}
                  onVegaChange={(e) =>
                    setStructure({
                      type: "change",
                      prop: "planEnding",
                      value: (e.detail as string) ?? "",
                    })
                  }
                />
                {structure.planEnding === "dateEnding" && (
                  <VegaDatePicker
                    id="last-payment-date"
                    data-vega-form="last-payment-date"
                    label="Last Payment Date"
                    required={true}
                    value={structure.endDate ?? ""}
                    format="MM-DD-YYYY"
                    minDate={addDays(
                      structure.firstPaymentDate ?? new Date(),
                      1
                    ).toString()}
                    onVegaChange={(e) =>
                      setStructure({
                        type: "change",
                        prop: "endDate",
                        value: e.detail as string,
                      })
                    }
                  />
                )}
                {structure.planEnding === "numberOfPayments" && (
                  <VegaInputNumeric
                    id="number-of-payments"
                    data-vega-form="number-of-payments"
                    label="Number of Payments"
                    required={true}
                    value={structure.numberOfPayments?.toString() ?? ""}
                    integerOnly={true}
                    min={1}
                    max={360}
                    onVegaChange={(e) =>
                      setStructure({
                        type: "change",
                        prop: "numberOfPayments",
                        value: e.detail,
                      })
                    }
                  />
                )}
              </VegaGrid>
            </PageCard>
          ) : null}
          <VegaFlex gap="size-8" justifyContent="end">
            <VegaButton
              id="structure-back-button"
              variant="secondary"
              label="Back"
              icon="fa-solid fa-chevron-left"
              onVegaClick={() => setStep(1)}
            />
            <VegaButton
              id="structure-next-button"
              variant="primary"
              type="submit"
              label="Next"
              icon="fa-solid fa-chevron-right"
              iconAlign="right"
            />
          </VegaFlex>
        </VegaFlex>
      </VegaForm>
    </>
  );
}
