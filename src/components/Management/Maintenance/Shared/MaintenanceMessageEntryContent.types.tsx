import { getTimezoneString } from "@/helperFunctions/TimeZoneUtils";
import {
  IMaintenanceLanguageMessage,
  IMaintenanceMessage,
} from "@/types/maintenanceMessages";
import { format, toZonedTime } from "date-fns-tz";

export interface IMaintenanceMessageInput extends IMaintenanceLanguageMessage {
  id: string;
}

export interface IMaintenanceMessageEntry {
  applications: string[];
  timeZone: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  messages: IMaintenanceMessageInput[];
}

export interface IMaintenanceMessageEntryRequest {
  messages: Omit<IMaintenanceMessageInput, "id">[];
  dateFromUtc: string;
  dateToUtc: string;
  timeZone: string;
  applications: string[];
}

export function mapMaintenanceMessageToEntry(
  detail: IMaintenanceMessage
): IMaintenanceMessageEntry {
  const timeZone = getTimezoneString(detail.timeZone);

  const startDateTime = new Date(detail.dateFromUtc + "Z");
  const endDateTime = new Date(detail.dateToUtc + "Z");

  const startDate = format(toZonedTime(startDateTime, timeZone), "MM-dd-yyyy");
  const startTime = startDateTime.toLocaleTimeString("en-US", {
    timeZone: timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const endDate = format(toZonedTime(endDateTime, timeZone), "MM-dd-yyyy");
  const endTime = endDateTime.toLocaleTimeString("en-US", {
    timeZone: timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const messages: IMaintenanceMessageInput[] = detail.messages.map(
    (msg, index) => ({
      ...msg,
      id: `${detail.maintenanceMessageId}-${index}`,
    })
  );

  return {
    applications: detail.applications,
    timeZone: detail.timeZone,
    startDate,
    startTime,
    endDate,
    endTime,
    messages,
  };
}
