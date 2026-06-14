"use client";

import PageHeader from "@/components/Common/PageHeader";
import PageCard from "@/components/Page/PageCard";
import { usePaymentPlanAuthorizationNames } from "@/hooks/usePaymentPlanAuthorizationNames";
import { usePaymentPlanScheduleTypeToNames } from "@/hooks/usePaymentPlanScheduleTypesToNames";
import { PaymentPlanAuthorizationType } from "@/types/enums/PaymentPlanAuthorizationType";
import { PaymentPlanScheduleType } from "@/types/enums/PaymentPlanScheduleType";
import { PaymentPlanType } from "@/types/enums/PaymentPlanType";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaInputSelect,
  VegaTable,
  VegaTableBody,
  VegaTableCell,
  VegaTableFoot,
  VegaTableFootCell,
  VegaTableFootRow,
  VegaTableHead,
  VegaTableHeadCell,
  VegaTableHeadRow,
  VegaTableRow,
} from "@globalpayments/vega-react";
import { add, format, isBefore, isEqual, isValid, parse, set } from "date-fns";
import { useFormatter } from "next-intl";
import { last, multiply, or, sum, update } from "ramda";
import { useMemo, useState } from "react";
import {
  IScheduledPaymentInstance,
  IScheduledPaymentStructure,
} from "./SetupPage.types";

interface ISchedule {
  payment: number;
  date: Date;
  amount: number;
  feeAmount: number;
}

const adjustDate = (dateValue: Date, scheduleType: PaymentPlanScheduleType) => {
  if (dateValue && isValid(dateValue)) {
    switch (scheduleType) {
      case PaymentPlanScheduleType.Weekly:
        return add(dateValue, {
          weeks: 1,
        });
      case PaymentPlanScheduleType.BiWeekly:
        return add(dateValue, {
          weeks: 2,
        });
      case PaymentPlanScheduleType.Monthly:
      case PaymentPlanScheduleType.SemiMonthly:
        return add(dateValue, {
          months: 1,
        });
      case PaymentPlanScheduleType.BiMonthly:
        return add(dateValue, {
          months: 2,
        });
      case PaymentPlanScheduleType.Quarterly:
        return add(dateValue, {
          months: 3,
        });
      case PaymentPlanScheduleType.SemiAnnually:
        return add(dateValue, {
          months: 6,
        });
      case PaymentPlanScheduleType.Annually:
        return add(dateValue, {
          years: 1,
        });
      default:
        return dateValue;
    }
  } else {
    return dateValue;
  }
};

const buildPaymentScheduleByDate = (structure: IScheduledPaymentStructure) => {
  const result: ISchedule[] = [];
  let nextDate: Date = parse(
    structure.firstPaymentDate,
    "MM-dd-yyyy",
    new Date()
  );

  if (structure.scheduleType === PaymentPlanScheduleType.Unassigned) {
    return [];
  }

  while (
    nextDate &&
    or(
      isBefore(nextDate, structure.endDate),
      isEqual(nextDate, structure.endDate)
    )
  ) {
    result.push({
      payment: result.length + 1,
      date: nextDate,
      amount: Number(structure.paymentAmount),
      feeAmount: Number(structure.paymentFeeAmount?.toFixed(2) ?? "0"),
    });

    if (structure.scheduleType === PaymentPlanScheduleType.SemiMonthly) {
      const secondPaymentDate = set(nextDate, {
        date: parseInt(format(structure.secondPaymentDate, "d")),
      });

      if (
        or(
          isBefore(secondPaymentDate, structure.endDate),
          isEqual(secondPaymentDate, structure.endDate)
        )
      ) {
        result.push({
          payment: result.length + 1,
          date: secondPaymentDate,
          amount: Number(structure.paymentAmount),
          feeAmount: Number(structure.paymentFeeAmount?.toFixed(2) ?? "0"),
        });
      }
    }

    nextDate = adjustDate(nextDate, structure.scheduleType);
  }

  return result;
};

const buildPaymentScheduleByInstances = (
  structure: IScheduledPaymentStructure
) => {
  const result: ISchedule[] = [];
  let nextDate: Date = parse(
    structure.firstPaymentDate,
    "MM-dd-yyyy",
    new Date()
  );

  if (structure.scheduleType === PaymentPlanScheduleType.Unassigned) {
    return [];
  }

  if (nextDate && structure.numberOfPayments) {
    for (let i = 0; i < structure.numberOfPayments; i++) {
      result.push({
        payment: i + 1,
        date: nextDate,
        amount: Number(structure.paymentAmount),
        feeAmount: Number(structure.paymentFeeAmount ?? "0"),
      });

      if (structure.scheduleType === PaymentPlanScheduleType.SemiMonthly) {
        const secondPaymentDate = set(nextDate, {
          date: parseInt(format(structure.secondPaymentDate, "d")),
        });

        if (i < structure.numberOfPayments - 1) {
          i += 1;
          result.push({
            payment: i + 1,
            date: secondPaymentDate,
            amount: Number(structure.paymentAmount),
            feeAmount: Number(structure.paymentFeeAmount ?? "0"),
          });
        }
      }

      nextDate = adjustDate(nextDate, structure.scheduleType);
    }
  }

  return result;
};

export default function ViewScheduleForm({
  structure,
  setStep,
  onSubmit,
}: {
  structure: IScheduledPaymentStructure;
  setStep: (step: number) => void;
  onSubmit: (
    instances: IScheduledPaymentInstance[],
    authorizationType: PaymentPlanAuthorizationType
  ) => void;
}) {
  const [authorizationType, setAuthorizationType] = useState<
    PaymentPlanAuthorizationType | undefined
  >(structure.authorizationType);
  const {
    existing: existingName,
    print: printName,
    recording: recordingName,
  } = usePaymentPlanAuthorizationNames();
  const scheduleTypeName = usePaymentPlanScheduleTypeToNames(
    structure.scheduleType
  );
  const authorizationTypeOptions = useMemo(() => {
    return [
      {
        id: PaymentPlanAuthorizationType.Existing.toString(),
        displayName: existingName,
      },
      {
        id: PaymentPlanAuthorizationType.Print.toString(),
        displayName: printName,
      },
      {
        id: PaymentPlanAuthorizationType.Recording.toString(),
        displayName: recordingName,
      },
    ];
  }, [existingName, printName, recordingName]);
  const formatter = useFormatter();
  const schedule = useMemo(() => {
    let result: ISchedule[] = [];
    // Logic to create a schedule preview based on the structure
    if (structure.firstPaymentDate) {
      if (
        structure.scheduledPaymentType === PaymentPlanType.PaymentPlan ||
        (structure.scheduledPaymentType === PaymentPlanType.RecurringPayment &&
          structure.endDate)
      ) {
        result = buildPaymentScheduleByDate(structure);
      } else {
        result = buildPaymentScheduleByInstances(structure);
      }

      return update(
        result.length - 1,
        {
          ...last(result),
          amount: Number(
            (
              structure.finalPaymentAmount || Number(structure.paymentAmount)
            ).toFixed(2)
          ),
          feeAmount: Number(
            (
              structure.finalPaymentFeeAmount || structure.paymentFeeAmount
            )?.toFixed(2) ?? "0"
          ),
        },
        result
      ) as ISchedule[];
    }

    return result;
  }, [structure]);

  return (
    <VegaForm
      data-vega-form="view-schedule-form"
      onVegaFormSubmit={(e) => {
        e.preventDefault();

        const now = new Date();

        onSubmit(
          schedule.map((item) => ({
            paymentDate: set(item.date, {
              hours: now.getHours(),
              minutes: now.getMinutes(),
              seconds: now.getSeconds(),
            }),
            amount: item.amount ?? 0,
          })),
          authorizationType ?? PaymentPlanAuthorizationType.Unassigned
        );
      }}
    >
      <VegaFlex direction="col" gap="size-20">
        <VegaCard padding="size-32" variant="border">
          <VegaFlex direction="col" gap="size-16">
            <PageHeader
              textPrimary="Confirm Payment Schedule"
              textSecondary='View and confirm the scheduled payment is set up correctly, and select "Back" to make changes'
              variant="font-h5"
            />
            {structure.planEnding === "open" ? (
              <VegaCard variant="border" padding="size-32">
                <VegaFont>
                  {`Recurring payments of ${formatter.number(
                    Number(structure.paymentAmount),
                    {
                      style: "currency",
                      currency: "USD",
                    }
                  )} until cancelled. Payments begin on ${format(structure.firstPaymentDate, "MMMM d, yyyy")} and are paid ${scheduleTypeName}.`}
                </VegaFont>
              </VegaCard>
            ) : (
              <VegaCard variant="border" style={{ overflow: "hidden" }}>
                <VegaTable
                  id="view-schedule-table"
                  scrollConfig={{
                    maxHeight: 400,
                    fixedHeader: true,
                    fixedFooter: true,
                  }}
                >
                  <VegaTableHead>
                    <VegaTableHeadRow>
                      <VegaTableHeadCell>Payment #</VegaTableHeadCell>
                      <VegaTableHeadCell>Date</VegaTableHeadCell>
                      <VegaTableHeadCell textAlign="right">
                        Amount
                      </VegaTableHeadCell>
                      <VegaTableHeadCell textAlign="right">
                        Fee
                      </VegaTableHeadCell>
                      <VegaTableHeadCell textAlign="right">
                        Total Payment
                      </VegaTableHeadCell>
                    </VegaTableHeadRow>
                  </VegaTableHead>
                  <VegaTableBody>
                    {schedule.map((item) => (
                      <VegaTableRow
                        rowKey={item.payment?.toString() ?? ""}
                        key={item.payment}
                      >
                        <VegaTableCell>{item.payment}</VegaTableCell>
                        <VegaTableCell>
                          {format(item.date, "EEEE, MMMM d, yyyy")}
                        </VegaTableCell>
                        <VegaTableCell textAlign="right">
                          {formatter.number(item.amount, {
                            style: "currency",
                            currency: "USD",
                          })}
                        </VegaTableCell>
                        <VegaTableCell textAlign="right">
                          {formatter.number(item.feeAmount, {
                            style: "currency",
                            currency: "USD",
                          })}
                        </VegaTableCell>
                        <VegaTableCell textAlign="right">
                          {formatter.number(item.amount + item.feeAmount, {
                            style: "currency",
                            currency: "USD",
                          })}
                        </VegaTableCell>
                      </VegaTableRow>
                    ))}
                  </VegaTableBody>
                  <VegaTableFoot>
                    <VegaTableFootRow>
                      <VegaTableFootCell>Total</VegaTableFootCell>
                      <VegaTableFootCell></VegaTableFootCell>
                      <VegaTableFootCell textAlign="right">
                        {formatter.number(
                          Number(structure.amount) ||
                            multiply(Number(structure.paymentAmount), 3),
                          {
                            style: "currency",
                            currency: "USD",
                          }
                        )}
                      </VegaTableFootCell>
                      <VegaTableFootCell textAlign="right">
                        {formatter.number(
                          sum(schedule.map((item) => item.feeAmount)),
                          {
                            style: "currency",
                            currency: "USD",
                          }
                        )}
                      </VegaTableFootCell>
                      <VegaTableFootCell textAlign="right">
                        {formatter.number(
                          sum(
                            schedule.map((item) => item.amount + item.feeAmount)
                          ),
                          {
                            style: "currency",
                            currency: "USD",
                          }
                        )}
                      </VegaTableFootCell>
                    </VegaTableFootRow>
                  </VegaTableFoot>
                </VegaTable>
              </VegaCard>
            )}
            <PageCard header="Authorization" headerVariant="font-h6">
              <VegaInputSelect
                id="authorization-type"
                data-vega-form="authorization-type"
                label="Authorization Type"
                required={true}
                source={authorizationTypeOptions}
                value={authorizationType?.toString() ?? ""}
                vegaDropdownProps={{
                  searchable: false,
                }}
                onVegaChange={(e) =>
                  setAuthorizationType(
                    Number(
                      (e.detail as string) ?? ""
                    ) as PaymentPlanAuthorizationType
                  )
                }
                hint="If you select 'Need to print contract for signing', after successfully saving the scheduled payment you will be given the option to print the contract."
              />
            </PageCard>
          </VegaFlex>
        </VegaCard>
        <VegaFlex gap="size-8" justifyContent="end">
          <VegaButton
            id="view-schedule-back-button"
            variant="secondary"
            label="Back"
            icon="fa-solid fa-chevron-left"
            onVegaClick={() => setStep(3)}
          />
          <VegaButton
            variant="primary"
            type="submit"
            label="Save Scheduled Payment"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaForm>
  );
}
