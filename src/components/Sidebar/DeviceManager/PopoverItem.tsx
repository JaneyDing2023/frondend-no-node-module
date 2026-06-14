"use client";

import { ITerminal } from "@/types/terminal";
import {
  VegaButtonCircle,
  VegaChip,
  VegaFlex,
  VegaTooltip,
} from "@globalpayments/vega-react";

export default function PopoverItem({
  editable,
  isSelected = false,
  terminal,
  selectTerminal,
  removeTerminal,
  updateTerminal,
}: {
  editable?: boolean;
  isSelected?: boolean;
  terminal: ITerminal;
  selectTerminal: (terminal: ITerminal) => void;
  removeTerminal: (terminal: ITerminal) => void;
  updateTerminal: (terminal: ITerminal) => void;
}) {
  return (
    <VegaFlex alignItems="center" justifyContent="space-between">
      <VegaTooltip
        disableInteractive={true}
        text={terminal.isConnected ? "Connected" : "Disconnected"}
      >
        <VegaChip
          bgColor="bg-tile"
          chipType="status"
          statusColor={terminal.isConnected ? "bg-status-success" : "bg-danger"}
          clickable={true}
          size="small"
          text={terminal.terminalDescription}
          variant={isSelected ? "outlined" : "filled-background"}
          onVegaClick={() => selectTerminal(terminal)}
        />
      </VegaTooltip>
      {editable && (
        <VegaFlex alignItems="center">
          <VegaButtonCircle
            label="Edit"
            size="small"
            variant="icon-only"
            icon="far fa-pen-to-square"
            iconColor="text-link"
            tooltip={{
              disableInteractive: true,
            }}
            onVegaClick={() => updateTerminal(terminal)}
          />
          <VegaButtonCircle
            label="Delete"
            size="small"
            variant="icon-only"
            icon="far fa-trash-can-xmark"
            tooltip={{
              disableInteractive: true,
            }}
            onVegaClick={() => removeTerminal(terminal)}
            danger
          />
        </VegaFlex>
      )}
    </VegaFlex>
  );
}
