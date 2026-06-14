"use client";

import { ITerminal } from "@/types/terminal";
import { ConnectionState } from "@/types/terminal/enums/ConnectionState";
import {
  VegaDivider,
  VegaFlex,
  VegaFont,
  VegaIcon,
  VegaLoadingIndicator,
  VegaTooltip,
} from "@globalpayments/vega-react";
import PopoverItem from "./PopoverItem";
import { equals, isEmpty, not } from "ramda";
import { useTerminal } from "@/hooks/useTerminalHub";

export default function TerminalList({
  connectionState,
  terminals,
  title,
  removeTerminal,
  updateTerminal,
}: {
  connectionState: ConnectionState;
  terminals: ITerminal[];
  title: string;
  removeTerminal: (terminal: ITerminal) => void;
  updateTerminal: (terminal: ITerminal) => void;
}) {
  const [selectedTerminal, switchToTerminal] = useTerminal();

  return (
    <VegaFlex direction="col" gap="size-8">
      <VegaFlex alignItems="center" gap="size-8">
        <VegaTooltip
          disableInteractive={true}
          text={
            connectionState === ConnectionState.Connected
              ? "Connected"
              : connectionState === ConnectionState.Disconnected
              ? "Disconnected"
              : "Connecting"
          }
        >
          {connectionState === ConnectionState.Connecting ||
          connectionState === ConnectionState.Reconnecting ? (
            <VegaLoadingIndicator size="micro" />
          ) : (
            <VegaIcon
              icon="fas fa-circle"
              color={
                connectionState === ConnectionState.Connected
                  ? "text-success"
                  : "text-error"
              }
            />
          )}
        </VegaTooltip>
        <VegaFont variant="font-field-label-em">{title}</VegaFont>
      </VegaFlex>
      <VegaDivider />
      <VegaFlex direction="col" gap="size-4">
        {not(equals(ConnectionState.Connected, connectionState)) ? (
          <VegaFont variant="font-footnote1-short">
            No connection established
          </VegaFont>
        ) : isEmpty(terminals) ? (
          <VegaFont variant="font-footnote1-short">
            No device(s) available
          </VegaFont>
        ) : (
          terminals.map((t) => (
            <PopoverItem
              key={`${t.serialNumber}-${t.terminalDescription}`}
              terminal={t}
              editable={!t.isLocal}
              isSelected={equals(
                selectedTerminal?.terminalDescription,
                t.terminalDescription
              )}
              selectTerminal={(terminal: ITerminal) => {
                switchToTerminal(terminal.terminalDescription);
              }}
              removeTerminal={removeTerminal}
              updateTerminal={updateTerminal}
            />
          ))
        )}
      </VegaFlex>
    </VegaFlex>
  );
}
