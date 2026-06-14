const timezones = [
  { name: "Eastern", offset: "-05:00", iana: "America/New_York" },
  { name: "Central", offset: "-06:00", iana: "America/Chicago" },
  { name: "Mountain", offset: "-07:00", iana: "America/Denver" },
  { name: "Pacific", offset: "-08:00", iana: "America/Los_Angeles" },
  { name: "Alaska", offset: "-09:00", iana: "America/Anchorage" },
  { name: "Hawaii", offset: "-10:00", iana: "Pacific/Honolulu" },
  { name: "Arizona", offset: "-07:00", iana: "America/Phoenix" },
  { name: "Atlantic", offset: "-04:00", iana: "America/Halifax" },
  { name: "UTC", offset: "+00:00", iana: "UTC" },
];

export function useTimeZoneOptions() {
  return timezones.map((tz) => ({
    id: `${tz.name}`,
    displayName: `${tz.name} (GMT ${tz.offset})`,
  }));
}
