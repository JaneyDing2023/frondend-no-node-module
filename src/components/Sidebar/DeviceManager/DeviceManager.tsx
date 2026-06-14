"use client";

import { authClient } from "@/app/[locale]/auth/client";
import SuccessModal from "@/components/Common/SuccessModal";
import TerminalAddModal from "@/components/Terminal/Add/TerminalAddModal";
import DeleteTerminalModal from "@/components/Terminal/Delete/DeleteTerminalModal";
import TerminalEditModal from "@/components/Terminal/Edit/TerminalEditModal";
import { useTerminal, useTerminalManager } from "@/hooks/useTerminalHub";
import { ITerminal } from "@/types/terminal";
import { ConnectionState } from "@/types/terminal/enums/ConnectionState";
import {
  VegaButton,
  VegaButtonCircle,
  VegaButtonLink,
  VegaCard,
  VegaChip,
  VegaFlex,
  VegaFont,
  VegaGrid,
  VegaIcon,
  VegaPopover,
  VegaTooltip,
} from "@globalpayments/vega-react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import TerminalList from "./TerminalList";

export default function DeviceManager({
  impersonatedUser,
}: {
  impersonatedUser: string;
}) {
  const { data: session } = authClient.useSession();
  const [
    [bdsConnectionState, hubConnectionState],
    [bdsTerminals, hubTerminals],
    activateTerminal,
    updateTerminal,
    removeTerminal,
  ] = useTerminalManager(impersonatedUser || session?.user?.userName || "");
  const [selectedTerminal] = useTerminal();
  const [addTerminalModalOpen, setAddTerminalModalOpen] = useState(false);
  const [addTerminalSuccessModalOpen, setAddTerminalSuccessModalOpen] =
    useState(false);
  const [editTerminalModalOpen, setEditTerminalModalOpen] = useState(false);
  const [editSuccessModalOpen, setEditSuccessModalOpen] = useState(false);
  const [deleteTerminalModalOpen, setDeleteTerminalModalOpen] = useState(false);
  const [deleteTerminalSuccessModalOpen, setDeleteTerminalSuccessModalOpen] =
    useState(false);
  const [terminalToMutate, setTerminalToMutate] = useState<ITerminal>();
  const popOverRef = useRef<HTMLVegaPopoverElement>(null);

  return (
    <>
      <VegaFlex alignItems="center" justifyContent="space-between">
        <VegaFlex gap="size-12" alignItems="center">
          <VegaIcon icon="fa-regular fa-mobile-screen" size="size-32" />
          <VegaTooltip
            disableInteractive={true}
            text={selectedTerminal?.isConnected ? "Connected" : "Disconnected"}
          >
            <VegaChip
              text={
                selectedTerminal?.terminalDescription || "No device available"
              }
              bgColor="bg-tile"
              chipType="status"
              size="small"
              statusColor={
                selectedTerminal
                  ? selectedTerminal.isConnected
                    ? "bg-status-success"
                    : "bg-danger"
                  : "bg-status-info"
              }
            />
          </VegaTooltip>
        </VegaFlex>
        <VegaFlex direction="col">
          <VegaPopover ref={popOverRef}>
            <VegaButtonCircle
              slot="popover-content"
              icon="far fa-ellipsis-vertical"
              variant="icon-only"
            />
            <VegaFlex slot="popover" direction="col" gap="size-12">
              <VegaFlex
                gap="size-12"
                alignItems="center"
                justifyContent="space-between"
              >
                <VegaFont variant="font-h4">Device Manager</VegaFont>
                {hubConnectionState === ConnectionState.Connected ? (
                  <VegaButtonLink
                    icon="far fa-plus"
                    label="Add New Terminal"
                    onVegaClick={() => setAddTerminalModalOpen(true)}
                    size="small"
                  />
                ) : null}
              </VegaFlex>
              <VegaCard variant="border" padding="size-16">
                <VegaGrid column={2} row={1} gap="size-16">
                  <TerminalList
                    connectionState={bdsConnectionState}
                    terminals={bdsTerminals}
                    title="Bolletta Device Service"
                    removeTerminal={(terminal: ITerminal) => {
                      setTerminalToMutate(terminal);
                      setDeleteTerminalModalOpen(true);
                    }}
                    updateTerminal={(terminal: ITerminal) => {
                      setTerminalToMutate(terminal);
                      setEditTerminalModalOpen(true);
                    }}
                  />
                  <TerminalList
                    connectionState={hubConnectionState}
                    terminals={hubTerminals}
                    title="Terminal Hub"
                    removeTerminal={(terminal: ITerminal) => {
                      setTerminalToMutate(terminal);
                      setDeleteTerminalModalOpen(true);
                    }}
                    updateTerminal={(terminal: ITerminal) => {
                      setTerminalToMutate(terminal);
                      setEditTerminalModalOpen(true);
                    }}
                  />
                </VegaGrid>
              </VegaCard>
            </VegaFlex>
          </VegaPopover>
        </VegaFlex>
      </VegaFlex>
      {addTerminalModalOpen &&
        createPortal(
          <TerminalAddModal
            open={addTerminalModalOpen}
            activateTerminal={activateTerminal}
            onAdd={() => {
              setAddTerminalModalOpen(false);
              setAddTerminalSuccessModalOpen(true);
            }}
            onClose={() => {
              setAddTerminalModalOpen(false);
              popOverRef.current?.hide();
            }}
          />,
          document.body
        )}
      {addTerminalSuccessModalOpen &&
        createPortal(
          <SuccessModal
            open={addTerminalSuccessModalOpen}
            setClose={() => {
              setAddTerminalSuccessModalOpen(false);
              return true;
            }}
            headerPrimary="New Terminal Added"
            headerSecondary="You will now return to the dashboard."
            cardSubTitle="Your terminal has been added to device manager."
            iconAltText="Terminal added successfully."
            footer={
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  label="Close"
                  onVegaClick={() => {
                    setAddTerminalSuccessModalOpen(false);
                  }}
                />
              </VegaFlex>
            }
          />,
          document.body
        )}
      {editTerminalModalOpen &&
        terminalToMutate &&
        createPortal(
          <TerminalEditModal
            terminal={terminalToMutate}
            open={editTerminalModalOpen}
            onClose={() => {
              setTerminalToMutate(undefined);
              setEditTerminalModalOpen(false);
            }}
            onUpdate={() => {
              setTerminalToMutate(undefined);
              setEditSuccessModalOpen(true);
              setEditTerminalModalOpen(false);
            }}
            updateTerminal={updateTerminal}
          />,
          document.body
        )}
      {editSuccessModalOpen &&
        createPortal(
          <SuccessModal
            open={editSuccessModalOpen}
            setClose={() => {
              setEditSuccessModalOpen(false);
              return true;
            }}
            headerPrimary="Terminal Edited"
            headerSecondary="You will now return to the dashboard."
            cardSubTitle="Your terminal changes have been saved."
            iconAltText="Terminal update successful."
            footer={
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  label="Exit to Dashboard"
                  variant="primary"
                  onVegaClick={() => {
                    setEditSuccessModalOpen(false);
                  }}
                />
              </VegaFlex>
            }
          />,
          document.body
        )}
      {deleteTerminalModalOpen &&
        terminalToMutate &&
        createPortal(
          <DeleteTerminalModal
            terminal={terminalToMutate}
            open={deleteTerminalModalOpen}
            onClose={() => {
              setTerminalToMutate(undefined);
              setDeleteTerminalModalOpen(false);
            }}
            onDelete={() => {
              setTerminalToMutate(undefined);
              setDeleteTerminalModalOpen(false);
              setDeleteTerminalSuccessModalOpen(true);
            }}
            removeTerminal={removeTerminal}
          />,
          document.body
        )}
      {deleteTerminalSuccessModalOpen &&
        createPortal(
          <SuccessModal
            open={true}
            setClose={() => {
              setDeleteTerminalSuccessModalOpen(false);
              return true;
            }}
            headerPrimary="Terminal Deleted"
            headerSecondary="You will now return to the dashboard."
            cardSubTitle="Your terminal device has been deleted."
            iconAltText="Terminal deleted successfully."
            footer={
              <VegaFlex gap="size-12" justifyContent="end">
                <VegaButton
                  label="Close"
                  variant="primary"
                  onVegaClick={() => setDeleteTerminalSuccessModalOpen(false)}
                />
              </VegaFlex>
            }
          />,
          document.body
        )}
    </>
  );
}
