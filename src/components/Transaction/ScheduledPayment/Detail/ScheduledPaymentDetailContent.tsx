"use client";
import { IScheduledPaymentBill } from "@/app/api/types/ScheduledPayment.types";
import ContentPage from "@/components/Common/ContentPage/ContentPage";
import ErrorCard from "@/components/ErrorCard/ErrorCard";
import { useBasePageSearchParams } from "@/hooks/useBasePageSearchParam";
import { usePaymentPlanScheduleTypeToNames } from "@/hooks/usePaymentPlanScheduleTypesToNames";
import { usePaymentPlanTypeToName } from "@/hooks/usePaymentPlanTypeToName";
import { useRouter } from "@/i18n/navigation";
import { TransactionRoute } from "@/types/routes/TransactionRoute";
import { ScheduledPaymentDetailResponse } from "@/types/ScheduledPayment.types";
import { UserGroupResponse } from "@/types/UserGroup.types";
import { VegaFlex } from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { head } from "ramda";
import { use, useMemo } from "react";
import ScheduledPaymentDetailHeader from "./ScheduledPaymentDetailHeader";
import ScheduledPaymentDetailIdentifierCard from "./ScheduledPaymentDetailIdentifierCard";
import ScheduledPaymentDetailPaymentInformation from "./ScheduledPaymentDetailPaymentInformation";
import ScheduledPaymentDetailPayorInformation from "./ScheduledPaymentDetailPayorInformation";
import ScheduledPaymentDetailScheduleInformation from "./ScheduledPaymentDetailScheduleInformation";
import ScheduledPaymentPaymentMethodCard from "./ScheduledPaymentPaymentMethodsCard";

export default function ScheduledPaymentDetailContent({
  detailRequest,
  userGroupRequest,
}: {
  detailRequest: Promise<ScheduledPaymentDetailResponse>;
  userGroupRequest: Promise<UserGroupResponse>;
}) {
  const detailResponse = use(detailRequest);
  const userGroupResponse = use(userGroupRequest);
  const params = useParams<TransactionRoute>();
  const { push } = useRouter();
  const basePageSearchParams = useBasePageSearchParams();
  const handleBack = () =>
    push(
      `/${params.merchant}/transactions/scheduledpayments?${basePageSearchParams.toString()}`
    );

  const handleActionsButtonClicked = (key: string) => {};

  const planType = usePaymentPlanTypeToName(
    detailResponse.isSuccessful
      ? detailResponse.scheduledPaymentDetail.planType
      : 0,
    userGroupResponse.isSuccessful
      ? userGroupResponse.group.recurringPaymentDisplayName
      : undefined
  );

  const scheduleTypeText = usePaymentPlanScheduleTypeToNames(
    detailResponse.isSuccessful
      ? detailResponse.scheduledPaymentDetail.scheduleType
      : 0
  );

  const bill = useMemo(() => {
    if (!detailResponse.isSuccessful) return null;
    return head(
      detailResponse.scheduledPaymentDetail.bills
    ) as IScheduledPaymentBill;
  }, [detailResponse]);

  if (detailResponse.isSuccessful) {
    return (
      <>
        <VegaFlex direction="col" gap="size-20">
          <ContentPage
            header={`View ${planType}`}
            subHeader="View a scheduled payment and take actions."
            onBackClick={handleBack}
            buttonToolTip="Return to Scheduled Payments Search page."
          >
            <ScheduledPaymentDetailHeader
              planId={detailResponse.scheduledPaymentDetail.id}
              billTypeName={bill?.billTypeName ?? ""}
              scheduleTypeText={scheduleTypeText}
              planAmount={detailResponse.scheduledPaymentDetail.amount}
              amountCollected={
                detailResponse.scheduledPaymentDetail.amountCollected
              }
              status={detailResponse.scheduledPaymentDetail.status}
            />
            <ScheduledPaymentDetailIdentifierCard bill={bill!} />
            <ScheduledPaymentDetailScheduleInformation
              planType={planType}
              scheduleTypeText={scheduleTypeText}
              createdDate={detailResponse.scheduledPaymentDetail.createdDate}
              createdBy={detailResponse.scheduledPaymentDetail.createdBy}
            />
            <ScheduledPaymentDetailPaymentInformation
              initialPaymentMethod={
                detailResponse.scheduledPaymentDetail.initialPaymentMethod
              }
              totalNumberOfPayments={
                detailResponse.scheduledPaymentDetail.totalNumberOfPayments
              }
            />
            <ScheduledPaymentDetailPayorInformation
              firstName={
                detailResponse.scheduledPaymentDetail.payorFirstName ?? "N/A"
              }
              lastName={
                detailResponse.scheduledPaymentDetail.payorLastName ?? "N/A"
              }
              email={detailResponse.scheduledPaymentDetail.payorEmail ?? "N/A"}
              phoneNumber={
                detailResponse.scheduledPaymentDetail.payorPhoneNumber ?? "N/A"
              }
            />
          </ContentPage>
          <ScheduledPaymentPaymentMethodCard
            primaryAccount={
              detailResponse.scheduledPaymentDetail.primaryAccount
            }
            secondaryAccount={
              detailResponse.scheduledPaymentDetail.secondaryAccount
            }
          />
          {/* <VegaFlex direction="row" justifyContent="end">
            <VegaButtonGroup
              id="scheduledPaymentActions"
              onVegaClick={(e) => handleActionsButtonClicked(e.detail)}
              iconAlign="left"
            >
              <VegaButtonGroupItem
                itemKey="edit"
                label={`Edit ${planType}`}
                icon="fa-solid fa-pen-to-square"
              />
              <VegaButtonGroupItem
                itemKey="otherActions"
                icon="fa-solid fa-chevron-down"
                dropdownProps={{
                  trigger: "click",
                }}
                dropdownSource={[
                  {
                    key: "instances",
                    label: "Instances",
                    prefixIcon: "fa-regular fa-clock-rotate-left",
                  },
                  {
                    key: "authorization",
                    label: "Authorization",
                    prefixIcon: "far fa-file-contract",
                  },
                  {
                    key: "restructure",
                    label: `Restructure ${planType}`,
                    prefixIcon: "far fa-arrows-repeat",
                  },
                  {
                    key: "delete",
                    label: "End Schedule",
                    prefixIcon: "fa-regular fa-trash-xmark",
                    danger: true,
                  },
                ]}
              />
            </VegaButtonGroup>
          </VegaFlex> */}
        </VegaFlex>
      </>
    );
  } else {
    return <ErrorCard message={detailResponse.message} />;
  }
}
