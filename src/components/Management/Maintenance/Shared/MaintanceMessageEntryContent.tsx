"use client";

import WarningExclamation from "@/components/images/WarningExclamation";
import EmptyStateCard from "@/components/ModalCard/EmptyStateCard";
import { getUtcDateString } from "@/helperFunctions/TimeZoneUtils";
import useObjectReducer from "@/hooks/useObjectReducer";
import { useProgressStepTracker } from "@/hooks/useProgressStepTracker";
import { useTimeZoneOptions } from "@/hooks/useTimeZoneOptions";
import { IMerchantApplicationConfiguration } from "@/types/configurations/IMerchantApplicationConfiguration";
import { Application } from "@/types/enums/Application";
import { Timezone } from "@/types/enums/Timezone";
import { IMaintenanceMessage } from "@/types/maintenanceMessages";
import {
  VegaButton,
  VegaCard,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaForm,
  VegaInputSelect,
  VegaProgressTracker,
} from "@globalpayments/vega-react";
import { equals, omit } from "ramda";
import { ReactNode, useCallback, useMemo, useState } from "react";
import { v4 } from "uuid";
import MaintenanceMessageDateTimeSelection from "./MaintenanceMessageDateTimeSelection";
import {
  IMaintenanceMessageEntry,
  IMaintenanceMessageEntryRequest,
  IMaintenanceMessageInput,
  mapMaintenanceMessageToEntry,
} from "./MaintenanceMessageEntryContent.types";
import NewMessageInputCard from "./NewMessageInputCard";
import NewMessageLimitModal from "./NewMessageLimitModal";

const steps = ["Schedule Maintenance", "Draft Message"];

export default function MaintenanceMessageEntryContent({
  applications,
  languages,
  localTimeZone,
  handleSubmitChanges,
  header,
  processingModal,
  currentMessageDetail,
}: {
  applications: IMerchantApplicationConfiguration[];
  languages: string[];
  localTimeZone: number;
  handleSubmitChanges: (
    data: IMaintenanceMessageEntryRequest,
    setAllComplete: VoidFunction
  ) => void;
  header: ReactNode;
  processingModal: (onSubmit: VoidFunction) => ReactNode;
  currentMessageDetail?: IMaintenanceMessage;
}) {
  const [step, completedSteps, setStep, setAllComplete] =
    useProgressStepTracker(steps);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const timeZoneOptions = useTimeZoneOptions();

  const [newMessageData, setNewMessageData] =
    useObjectReducer<IMaintenanceMessageEntry>(
      currentMessageDetail
        ? mapMaintenanceMessageToEntry(currentMessageDetail)
        : {
            timeZone: Timezone[localTimeZone],
            applications: [],
            messages: [],
            startDate: "",
            startTime: "",
            endDate: "",
            endTime: "",
          }
    );

  const applicationOptions = useMemo(
    () =>
      applications.map((x) => ({
        id: `${Application[x.applicationId]}`,
        displayName: `(${x.applicationId}) ${Application[x.applicationId]}`,
      })),
    [applications]
  );

  const availableLanguageOptions = useCallback(
    (currentLanguage: string) => {
      const usedLanguages = newMessageData.messages
        .map((m) => m.language)
        .filter((lang) => lang !== currentLanguage);
      return languages.filter((lang) => !usedLanguages.includes(lang));
    },
    [newMessageData.messages, languages]
  );

  const handleAddMessage = () => {
    if (newMessageData.messages.length < languages.length) {
      setNewMessageData({
        type: "change",
        prop: "messages",
        value: [
          ...newMessageData.messages,
          {
            language: "",
            message: "",
            languageName: "",
            id: v4(),
          },
        ],
      });
    } else {
      setLimitModalOpen(true);
    }
  };

  const handleSaveChanges = useCallback(async () => {
    if (newMessageData.messages.length === 0) {
      return;
    }

    const request = {
      messages: newMessageData.messages.map((msg) => omit(["id"], msg)),
      dateFromUtc: getUtcDateString(
        `${newMessageData.startDate} ${newMessageData.startTime}`,
        newMessageData.timeZone
      ),
      dateToUtc: getUtcDateString(
        `${newMessageData.endDate} ${newMessageData.endTime}`,
        newMessageData.timeZone
      ),
      timeZone: newMessageData.timeZone,
      applications: newMessageData.applications,
    };
    handleSubmitChanges(request, setAllComplete);
  }, [
    handleSubmitChanges,
    newMessageData.applications,
    newMessageData.endDate,
    newMessageData.endTime,
    newMessageData.messages,
    newMessageData.startDate,
    newMessageData.startTime,
    newMessageData.timeZone,
    setAllComplete,
  ]);

  const memoizedProcessingModal = useMemo(
    () => processingModal(handleSaveChanges),
    [processingModal, handleSaveChanges]
  );

  return (
    <>
      {header}
      <VegaCard variant="border" padding="size-32">
        <VegaProgressTracker
          canClickStep={false}
          direction="horizontal"
          current={step}
          completedSteps={completedSteps}
          steps={steps}
        />
        {equals(step, 0) ? (
          <>
            <VegaForm
              data-vega-form="newMessageEntryForm"
              onVegaFormSubmit={() => setStep(1)}
            >
              <VegaFlex
                direction="col"
                gap="size-20"
                margin={{ top: "size-20" }}
              >
                <VegaCard variant="border" padding="size-24">
                  <VegaFlex direction="col" gap="size-16">
                    <VegaFont variant="font-h5">Application Selection</VegaFont>
                    <VegaInputSelect
                      label="Applications"
                      data-vega-form="applications"
                      required
                      value={newMessageData.applications}
                      source={applicationOptions}
                      selectType="multiple"
                      onVegaChange={(e) => {
                        setNewMessageData({
                          type: "change",
                          prop: "applications",
                          value: [...e.detail],
                        });
                      }}
                    />
                  </VegaFlex>
                </VegaCard>
                <VegaCard variant="border" padding="size-24">
                  <VegaFlex direction="col" gap="size-16">
                    <VegaFont variant="font-h5">Timezone</VegaFont>
                    <VegaInputSelect
                      label="Timezone"
                      data-vega-form="timezone"
                      required
                      source={timeZoneOptions}
                      value={newMessageData.timeZone}
                      onVegaChange={(e) => {
                        setNewMessageData({
                          type: "change",
                          prop: "timeZone",
                          value: e.detail as string,
                        });
                      }}
                    />
                  </VegaFlex>
                </VegaCard>
                <MaintenanceMessageDateTimeSelection
                  newMessageData={newMessageData}
                  setNewMessageData={setNewMessageData}
                />
                <VegaFlex direction="row" justifyContent="end">
                  <VegaButton
                    label="Next"
                    icon="fa-solid fa-chevron-right"
                    iconAlign="right"
                    type="submit"
                    variant="primary"
                  />
                </VegaFlex>
              </VegaFlex>
            </VegaForm>
          </>
        ) : null}
        {equals(step, 1) ? (
          <>
            <VegaForm
              data-vega-form="maintenanceMessageEntry"
              onVegaFormSubmit={handleSaveChanges}
            >
              <VegaFlex
                direction="col"
                gap="size-20"
                margin={{ top: "size-20" }}
              >
                <VegaCard padding="size-24" variant="border">
                  <VegaFlex direction="col" gap="size-16">
                    <VegaFlex direction="row" justifyContent="space-between">
                      <VegaFlex direction="col">
                        <VegaFlex
                          direction="row"
                          alignItems="center"
                          gap="size-8"
                        >
                          <VegaFont variant="font-h5">Message Details</VegaFont>
                          <VegaChip
                            bgColor="bg-action-active"
                            textColor="text-white"
                            text={`${newMessageData.messages.length}/${languages.length}`}
                            size="extra-small"
                          />
                        </VegaFlex>
                        <VegaFont variant="font-field-label-sm">
                          {currentMessageDetail
                            ? "Edit or add messages to display during maintenance."
                            : "Add messages to display during maintenance."}
                        </VegaFont>
                      </VegaFlex>
                      <VegaButton
                        label="New Message"
                        icon="far fa-plus"
                        onVegaClick={() => handleAddMessage()}
                      />
                    </VegaFlex>
                    {equals(newMessageData.messages.length, 0) ? (
                      <EmptyStateCard
                        title="No maintenance messages available"
                        subTitle='Select "New Message" to add a new message.'
                        icon={<WarningExclamation />}
                      />
                    ) : (
                      <>
                        {newMessageData.messages.map(
                          (msg: IMaintenanceMessageInput, idx: number) => (
                            <NewMessageInputCard
                              key={msg.id}
                              message={msg}
                              onDelete={() =>
                                setNewMessageData({
                                  type: "change",
                                  prop: "messages",
                                  value: newMessageData.messages.filter(
                                    (_, i) => i !== idx
                                  ),
                                })
                              }
                              languageOptions={availableLanguageOptions(
                                msg.language
                              )}
                              onMessageUpdate={(msg) => {
                                const updatedMessages = [
                                  ...newMessageData.messages,
                                ];
                                updatedMessages[idx] = msg;
                                setNewMessageData({
                                  type: "change",
                                  prop: "messages",
                                  value: updatedMessages,
                                });
                              }}
                            />
                          )
                        )}
                      </>
                    )}
                  </VegaFlex>
                </VegaCard>
                <VegaFlex justifyContent="end" gap="size-12">
                  <VegaButton
                    variant="secondary"
                    label="Back"
                    icon="fa-solid fa-chevron-left"
                    onVegaClick={() => setStep(0)}
                  />
                  <VegaButton label="Save Changes" type="submit" />
                </VegaFlex>
              </VegaFlex>
            </VegaForm>
          </>
        ) : null}
      </VegaCard>
      <NewMessageLimitModal open={limitModalOpen} setOpen={setLimitModalOpen} />
      {memoizedProcessingModal}
    </>
  );
}
