import MultipleEmailInput from "@/components/MultipleEmailInput/MultipleEmailInput";
import PageCard from "@/components/Page/PageCard";
import { VegaFormCustomEvent } from "@globalpayments/vega";
import { VegaFlex, VegaFont, VegaForm } from "@globalpayments/vega-react";
import { ReactNode } from "react";

export default function EmailInputForm({
  value,
  onSubmit,
  footer,
}: {
  value?: string;
  onSubmit: (e: VegaFormCustomEvent<unknown>) => void;
  footer: ReactNode;
}) {
  return (
    <VegaForm onVegaFormSubmit={onSubmit}>
      <VegaFlex gap="size-20" direction="col">
        <PageCard variant="border" header="Recipients" headerVariant="font-h6">
          <VegaFlex gap="size-8" direction="col">
            <MultipleEmailInput label="Email Addresses" value={value} />
            <VegaFlex margin={{ left: "size-8" }}>
              <VegaFont color="text-secondary" variant="font-field-label-xs">
                Separate multiple addresses with a &quot;;&quot;.
              </VegaFont>
            </VegaFlex>
          </VegaFlex>
        </PageCard>
        {footer}
      </VegaFlex>
    </VegaForm>
  );
}
