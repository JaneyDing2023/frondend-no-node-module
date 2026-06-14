"use client";

import { Link } from "@/i18n/navigation";
import { VegaCard, VegaFlex, VegaFont } from "@globalpayments/vega-react";
import styles from "./QuickAction.module.scss";

export default function QuickAction({
  children,
  description,
  href,
  label,
  onClickHandler,
}: {
  children?: React.ReactNode;
  /**
   * Optionally specify a short description of the quick action.
   */
  description?: string;
  /**
   * Optionally specify the relative path to the route you want to navigate the user to. Leave empty if you want to use the onClickHandler instead.
   */
  href?: string;
  /**
   * The label to display for this quick action.
   */
  label: string;
  /**
   * Optionlly specify the click handler to pass to the link. If specifying this prop do not supply the href prop
   */
  onClickHandler?: VoidFunction;
}) {
  return (
    <VegaCard
      padding="size-24"
      variant="border"
      className={styles.quickActionCard}
    >
      <VegaFlex direction="col" alignItems="center">
        <Link
          href={href || ""}
          className={styles.plain}
          onClick={onClickHandler}
        >
          {children}
        </Link>
        <VegaFont variant="font-h5" color="text-primary" textAlign="center">
          <Link
            href={href || ""}
            className={styles.plain}
            onClick={onClickHandler}
          >
            {label}
          </Link>
        </VegaFont>
        {description ? (
          <>
            <VegaFont
              variant="font-field-label"
              color="text-disabled"
              textAlign="center"
            >
              {description}
            </VegaFont>
          </>
        ) : null}
      </VegaFlex>
    </VegaCard>
  );
}
