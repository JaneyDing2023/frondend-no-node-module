import { parse } from "date-fns";
import { fromZonedTime } from "date-fns-tz";

export function getTimezoneString(timezone: string) {
  switch (timezone) {
    case "Eastern":
      return "America/New_York";
    case "Central":
      return "America/Chicago";
    case "Mountain":
      return "America/Denver";
    case "Pacific":
      return "America/Los_Angeles";
    case "Alaska":
      return "America/Anchorage";
    case "Hawaii":
      return "Pacific/Honolulu";
    default:
      return "UTC";
  }
}

export function formatDateWithTimezone(dateUtc: string, timezone: string) {
  return new Date(dateUtc + "Z").toLocaleString("en-US", {
    timeZone: getTimezoneString(timezone),
    timeZoneName: "short",
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getUtcDateString(dateString: string, timeZone: string) {
  // Parse the date string (assuming it's in the given timezone)
  const parsedDate = parse(dateString, "MM-dd-yyyy HH:mm", new Date(0));
  const utcDate = fromZonedTime(parsedDate, getTimezoneString(timeZone));
  return utcDate.toISOString();
}
