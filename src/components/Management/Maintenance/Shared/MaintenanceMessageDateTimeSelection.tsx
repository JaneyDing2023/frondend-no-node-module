import { ObjectReducerDispatch } from "@/hooks/useObjectReducer";
import {
  dateRangeValidator,
  dateValidator,
} from "@/validationRules/MaintenanceMessageDateTimeValidation";
import {
  VegaCard,
  VegaDatePicker,
  VegaFlex,
  VegaFont,
  VegaTimePicker,
} from "@globalpayments/vega-react";
import { useMemo } from "react";
import { IMaintenanceMessageEntry } from "./MaintenanceMessageEntryContent.types";

export default function MaintenanceMessageDateTimeSelection({
  newMessageData,
  setNewMessageData,
}: {
  newMessageData: IMaintenanceMessageEntry;
  setNewMessageData: ObjectReducerDispatch<IMaintenanceMessageEntry>;
}) {
  const dateSelectorValidator = useMemo(
    () => dateRangeValidator(false, newMessageData),
    [newMessageData]
  );
  const timeSelectorValidator = useMemo(
    () => dateRangeValidator(true, newMessageData),
    [newMessageData]
  );

  const startDateValidator = useMemo(
    () =>
      dateValidator(
        false,
        "Start",
        newMessageData.startDate,
        newMessageData.startTime
      ),
    [newMessageData]
  );
  const startTimeValidator = useMemo(
    () =>
      dateValidator(
        true,
        "Start",
        newMessageData.startDate,
        newMessageData.startTime
      ),
    [newMessageData]
  );

  const endDateValidator = useMemo(
    () =>
      dateValidator(
        false,
        "End",
        newMessageData.startDate,
        newMessageData.startTime
      ),
    [newMessageData]
  );

  const endTimeValidator = useMemo(
    () =>
      dateValidator(
        true,
        "End",
        newMessageData.startDate,
        newMessageData.startTime
      ),
    [newMessageData]
  );

  return (
    <>
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-16">
          <VegaFont variant="font-h5">Start Date and Time</VegaFont>
          <VegaFlex direction="row" gap="size-16">
            <VegaDatePicker
              label="Start Date"
              data-vega-form="startDatePicker"
              required
              format="MM-DD-YYYY"
              value={newMessageData.startDate}
              validationRules={[dateSelectorValidator, startDateValidator]}
              onVegaChange={(e) => {
                e.preventDefault();
                setNewMessageData({
                  type: "change",
                  prop: "startDate",
                  value: e.detail as string,
                });
              }}
            />
            <VegaTimePicker
              label="Start Time"
              data-vega-form="startTimePicker"
              required
              value={newMessageData.startTime}
              validationRules={[timeSelectorValidator, startTimeValidator]}
              onVegaChange={(e) =>
                setNewMessageData({
                  type: "change",
                  prop: "startTime",
                  value: e.detail as string,
                })
              }
            />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
      <VegaCard variant="border" padding="size-24">
        <VegaFlex direction="col" gap="size-16">
          <VegaFont variant="font-h5">End Date and Time</VegaFont>
          <VegaFlex direction="row" gap="size-16">
            <VegaDatePicker
              label="End Date"
              data-vega-form="endDatePicker"
              required
              format="MM-DD-YYYY"
              value={newMessageData.endDate}
              validationRules={[dateSelectorValidator, endDateValidator]}
              onVegaChange={(e) =>
                setNewMessageData({
                  type: "change",
                  prop: "endDate",
                  value: e.detail as string,
                })
              }
            />
            <VegaTimePicker
              label="End Time"
              data-vega-form="endTimePicker"
              required
              value={newMessageData.endTime}
              validationRules={[timeSelectorValidator, endTimeValidator]}
              onVegaChange={(e) =>
                setNewMessageData({
                  type: "change",
                  prop: "endTime",
                  value: e.detail as string,
                })
              }
            />
          </VegaFlex>
        </VegaFlex>
      </VegaCard>
    </>
  );
}
