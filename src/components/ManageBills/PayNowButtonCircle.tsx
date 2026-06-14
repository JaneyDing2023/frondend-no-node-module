"use client";

import IconButtonCircle from "../Common/IconButtonCircle/IconButtonCircle";

export default function PayNowButtonCircle({
  onClick,
}: {
  onClick: VoidFunction;
}) {
  return (
    <IconButtonCircle
      icon="fa-regular fa-credit-card"
      label="Pay Now"
      onVegaClick={onClick}
    />
  );
}
