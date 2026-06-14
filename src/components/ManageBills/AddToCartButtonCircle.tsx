"use client";

import IconButtonCircle from "../Common/IconButtonCircle/IconButtonCircle";

export default function AddToCartButtonCircle({
  onClick,
}: {
  onClick: VoidFunction;
}) {
  return (
    <IconButtonCircle
      icon="fa-regular fa-cart-plus"
      label="Add to cart"
      onVegaClick={onClick}
    />
  );
}
