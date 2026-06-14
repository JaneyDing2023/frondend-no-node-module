"use client";

import PageCard from "@/components/Page/PageCard";
import PasswordGroup from "@/components/PasswordGroup/PasswordGroup";
import { UserCreateEdit } from "@/types/User.types";
import {
  VegaBanner,
  VegaBox,
  VegaButton,
  VegaFlex,
  VegaForm,
  VegaGrid,
  VegaInput,
} from "@globalpayments/vega-react";
import { useRef } from "react";

export default function EditApiCredentialsUserInformationForm({
  credentials,
  onCancel,
  onSubmit,
}: {
  credentials: UserCreateEdit;
  onCancel: VoidFunction;
  onSubmit: (user: Partial<UserCreateEdit>) => void;
}) {
  const formRef = useRef<HTMLVegaFormElement>(null);

  return (
    <VegaForm
      data-vega-form="user-information-form"
      disableBlurValidation={true}
      onVegaFormSubmit={(e) => {
        e.preventDefault();
        onSubmit(e.detail as Partial<UserCreateEdit>);
      }}
      ref={formRef}
    >
      <VegaFlex direction="col" gap="size-20">
        <PageCard
          variant="border"
          header="API Credentials Information"
          headerVariant="font-h5"
        >
          <VegaGrid column={2} gap="size-20">
            <VegaBox gridColumn="1 / span 2">
              <VegaInput
                id="userName"
                data-vega-form="userName"
                disabled={true}
                label="API Username"
                maxLength={50}
                required={true}
                value={credentials.userName}
              />
            </VegaBox>
            <VegaBox gridColumn="1 / span 2">
              <VegaInput
                id="email"
                data-vega-form="email"
                disabled={true}
                label="Email Address"
                maxLength={70}
                required={true}
                type="email"
                value={credentials.email}
              />
            </VegaBox>
            <VegaBox gridColumn="1 / span 2">
              <VegaBanner
                content="Leave the password and confirm password fields blank to keep the current password."
                showCloseButton={false}
              />
            </VegaBox>
            <PasswordGroup
              required={false}
              password={credentials.password}
              confirmPassword={credentials.confirmPassword}
            />
          </VegaGrid>
        </PageCard>
        <VegaFlex gap="size-12" justifyContent="end">
          <VegaButton
            id="add-credential-cancel"
            label="Cancel"
            variant="secondary"
            onVegaClick={onCancel}
          />
          <VegaButton
            id="add-credential-next"
            label="Next"
            icon="fa-regular fa-chevron-right"
            iconAlign="right"
            type="submit"
            variant="primary"
          />
        </VegaFlex>
      </VegaFlex>
    </VegaForm>
  );
}
