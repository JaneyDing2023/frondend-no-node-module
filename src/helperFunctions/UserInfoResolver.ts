"use server";

import { headers } from "next/headers";
import { UAParser } from "ua-parser-js";

export async function getUserBrowserInfo() {
  const incoming = await headers();
  const userAgent = incoming.get("user-agent") ?? "";
  const xff =
    incoming.get("x-forwarded-for") ?? incoming.get("x-real-ip") ?? "";
  const clientIp = xff.split(",")[0].trim() || undefined;
  const { browser, cpu, device } = UAParser(userAgent);

  return {
    userAgent: `Browser=${browser.toString()}; CPU=${cpu.toString()}; Device=${device.toString()}`,
    clientIp,
  };
}
