import { IMaintenanceMessageEntry } from "@/components/Management/Maintenance/Shared/MaintenanceMessageEntryContent.types";
import { FormFieldStatusMeta } from "@globalpayments/vega";
import { isBefore, parse, startOfDay } from "date-fns";

export const dateValidator = (
  isTimePicker: boolean,
  type: "Start" | "End",
  date: string,
  time?: string
) => ({
  canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
    return typeof input === "string" && !status.disabled && status.visible;
  },

  shouldShowError(status: FormFieldStatusMeta): boolean {
    return (
      !status.disabled && status.visible && (status.touched || status.modified)
    );
  },

  evaluate: async () => {
    if (!date) return { isValid: true, message: "" };

    const now = new Date();
    const parsedDate = parse(date, "MM-dd-yyyy", now);

    if (isNaN(parsedDate.getTime())) {
      return {
        isValid: false,
        message: isTimePicker ? " " : `Invalid ${type.toLowerCase()} date.`,
      };
    }

    if (time) {
      const parsedDateTime = parse(`${date} ${time}`, "MM-dd-yyyy HH:mm", now);

      if (isBefore(parsedDateTime, now)) {
        return {
          isValid: false,
          message: isTimePicker
            ? " "
            : `${type} date-time cannot be in the past.`,
        };
      }
    }

    if (isBefore(startOfDay(parsedDate), startOfDay(now))) {
      return {
        isValid: false,
        message: isTimePicker ? " " : `${type} date cannot be in the past.`,
      };
    }

    return { isValid: true, message: "" };
  },
});

export const dateRangeValidator = (
  isTimePicker: boolean,
  messageDate: IMaintenanceMessageEntry
) => ({
  canEvaluate(input: unknown, status: FormFieldStatusMeta): boolean {
    return typeof input === "string" && !status.disabled && status.visible;
  },

  shouldShowError(status: FormFieldStatusMeta): boolean {
    return (
      !status.disabled && status.visible && (status.touched || status.modified)
    );
  },

  evaluate: async () => {
    if (
      messageDate.endDate &&
      messageDate.endTime &&
      messageDate.startDate &&
      messageDate.startTime
    ) {
      const startDateTime = parse(
        `${messageDate.startDate} ${messageDate.startTime}`,
        "MM-dd-yyyy HH:mm",
        new Date()
      ).getTime();

      const endDateTime = parse(
        `${messageDate.endDate} ${messageDate.endTime}`,
        "MM-dd-yyyy HH:mm",
        new Date()
      ).getTime();

      if (isNaN(startDateTime) || isNaN(endDateTime)) {
        return { isValid: true, message: "" };
      }

      if (endDateTime < startDateTime) {
        return {
          isValid: false,
          message: isTimePicker ? " " : "Start date cannot be after end date.",
        };
      }

      if (startDateTime === endDateTime) {
        return {
          isValid: false,
          message: isTimePicker
            ? " "
            : "Start date cannot be the same as end date.",
        };
      }
    }

    return { isValid: true, message: "" };
  },
});
