import {
  differenceInBusinessDays,
  differenceInCalendarDays,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds,
  format,
} from "date-fns";
import { equals, negate } from "ramda";
import { useEffect, useState } from "react";

function computeDateDifference(
  dateLeft: string | number | Date | undefined,
  dateRight: string | number | Date | undefined,
  unit:
    | "seconds"
    | "minutes"
    | "hours"
    | "businessDays"
    | "calendarDays"
    | "days"
) {
  let difference = 0;
  let distance = "";

  if (!dateLeft || !dateRight) {
    return "";
  }

  switch (unit) {
    case "seconds":
      difference = differenceInSeconds(dateLeft, dateRight);
      distance = equals(1, Math.abs(difference)) ? "second" : "seconds";
      break;
    case "minutes":
      difference = differenceInMinutes(dateLeft, dateRight);
      distance = equals(1, Math.abs(difference)) ? "minute" : "minutes";
      break;
    case "hours":
      difference = differenceInHours(dateLeft, dateRight);
      distance = equals(1, Math.abs(difference)) ? "hour" : "hours";
      break;
    case "businessDays":
      difference = differenceInBusinessDays(
        format(dateLeft, "MM/dd/yyyy"),
        format(dateRight, "MM/dd/yyyy")
      );
      distance = equals(1, Math.abs(difference)) ? "day" : "days";
      break;
    case "calendarDays":
      difference = differenceInCalendarDays(
        format(dateLeft, "MM/dd/yyyy"),
        format(dateRight, "MM/dd/yyyy")
      );
      distance = equals(1, Math.abs(difference)) ? "day" : "days";
      break;
    case "days":
      difference = differenceInDays(
        format(dateLeft, "MM/dd/yyyy"),
        format(dateRight, "MM/dd/yyyy")
      );
      distance = equals(1, Math.abs(difference)) ? "day" : "days";
      break;
  }

  return difference > 0
    ? `in ${difference} ${distance}`
    : difference < 0
    ? `${negate(difference)} ${distance} ago`
    : "Today";
}

export function useDateDifference(
  dateLeft: string | number | Date | undefined,
  dateRight: string | number | Date | undefined,
  unit:
    | "seconds"
    | "minutes"
    | "hours"
    | "businessDays"
    | "calendarDays"
    | "days"
) {
  const [difference, setDifference] = useState("");

  useEffect(() => {
    setDifference(computeDateDifference(dateLeft, dateRight, unit));
  }, [dateLeft, dateRight, unit]);

  return difference;
}
