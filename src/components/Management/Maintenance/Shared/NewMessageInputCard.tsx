import useObjectReducer from "@/hooks/useObjectReducer";
import {
  VegaButton,
  VegaCard,
  VegaFlex,
  VegaFont,
  VegaInputSelect,
  VegaTextarea,
} from "@globalpayments/vega-react";
import { useMemo } from "react";
import { IMaintenanceMessageInput } from "./MaintenanceMessageEntryContent.types";

export default function NewMessageInputCard({
  message,
  languageOptions,
  onDelete,
  onMessageUpdate,
}: {
  message: IMaintenanceMessageInput;
  languageOptions: string[];
  onDelete: VoidFunction;
  onMessageUpdate: (message: IMaintenanceMessageInput) => void;
}) {
  const availableLangauges = useMemo(
    () =>
      languageOptions.map((x) => ({
        id: x,
        displayName: x,
      })),
    [languageOptions]
  );

  const [msg, setMsg] = useObjectReducer(message);

  const updateMessage = (message: string, language: string) => {
    setMsg({
      type: "evolve",
      partial: {
        message: message,
        language: language,
        languageName: language,
      },
    });

    onMessageUpdate({
      message: message,
      language: language,
      languageName: language,
      id: msg.id,
    });
  };

  return (
    <VegaCard variant="border" padding="size-24">
      <VegaFlex direction="col" gap="size-16">
        <VegaFlex direction="row" justifyContent="space-between">
          <VegaFont variant="font-h6">Message</VegaFont>
          <VegaButton
            variant="secondary"
            danger
            label="Delete"
            icon="far fa-trash"
            onVegaClick={onDelete}
          />
        </VegaFlex>
        <VegaInputSelect
          required
          data-vega-form={`languageEntry-${message.language}`}
          value={message.language}
          label="Language"
          source={availableLangauges}
          selectType="single"
          onVegaChange={(e) => {
            updateMessage(msg.message, e.detail as string);
          }}
        />
        <VegaTextarea
          required
          label="Message"
          minLength={3}
          maxLength={500}
          showCounter
          data-vega-form={`messageEntry-${message.language}`}
          value={message.message}
          onVegaChange={(e) => {
            updateMessage(e.detail, msg.language);
          }}
        />
      </VegaFlex>
    </VegaCard>
  );
}
