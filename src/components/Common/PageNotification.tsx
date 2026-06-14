"use client";

import { VegaNotify } from "@globalpayments/vega";
import { useEffect, useRef } from "react";

const notify = (title: string, message: string) => {
  VegaNotify.open({
    title,
    duration: 0,
    message,
    type: "error",
  });
};

export default function PageNotification({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  const firstMounted = useRef(true);

  useEffect(() => {
    if (firstMounted.current) {
      if (title) {
        notify(title, message);
      }
    }

    firstMounted.current = false;
  });

  return null;
}
