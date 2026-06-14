"use client";

import IconButtonCircle from "../Common/IconButtonCircle/IconButtonCircle";

export default function BillDetailButtonCircle({
  onClick,
}: {
  onClick: VoidFunction;
}) {
  return (
    <IconButtonCircle
      icon="fa-regular fa-circle-info"
      label="View Details"
      onVegaClick={onClick}
    />
  );
}
