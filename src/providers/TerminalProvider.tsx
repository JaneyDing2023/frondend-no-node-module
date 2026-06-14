import { ITerminal } from "@/types/terminal";
import {
  and,
  any,
  append,
  concat,
  eqProps,
  filter,
  lensProp,
  map,
  prepend,
  propEq,
  reject,
  set,
  when,
} from "ramda";
import { Dispatch, createContext, useReducer } from "react";

interface IResetTerminal {
  type: "reset";
}

interface IAddTerminal {
  type: "add";
  terminal: ITerminal;
}

interface IReplaceTerminals {
  type: "replace";
  terminals: ITerminal[];
}

interface IPrependTerminal {
  type: "prepend";
  terminal: ITerminal;
}

interface IRemoveTerminal extends Pick<
  ITerminal,
  "terminalDescription" | "serialNumber"
> {
  type: "remove";
}

interface ISetTerminals {
  type: "set";
  terminals: ITerminal[];
}

interface ISelectTerminal extends Pick<ITerminal, "terminalDescription"> {
  type: "select";
}

interface ITerminalConnectionStateChanged extends Pick<
  ITerminal,
  "isConnected" | "serialNumber"
> {
  type: "connectedChanged";
}

interface ITerminalNameChanged extends Pick<
  ITerminal,
  "terminalDescription" | "serialNumber"
> {
  type: "updateName";
  newTerminalDescription: string;
}

type TerminalActions =
  | IAddTerminal
  | IReplaceTerminals
  | IPrependTerminal
  | IRemoveTerminal
  | IResetTerminal
  | ISelectTerminal
  | ISetTerminals
  | ITerminalConnectionStateChanged
  | ITerminalNameChanged;

function terminalReducer(
  terminals: ITerminal[],
  action: TerminalActions
): ITerminal[] {
  switch (action.type) {
    case "add":
      return append(action.terminal, terminals);
    case "replace":
      return concat(filter(propEq("bds", "make"), terminals), action.terminals);
    case "prepend":
      return prepend(action.terminal, terminals);
    case "remove":
      return when<ITerminal[], ITerminal[]>(
        any(eqProps("serialNumber", action)),
        reject((x: ITerminal) =>
          and(
            eqProps("terminalDescription", x, action),
            eqProps("serialNumber", x, action)
          )
        ),
        terminals
      );
    case "reset":
      return filter(propEq("bds", "make"), terminals);
    case "select":
      return map(
        (x: ITerminal) =>
          set(
            lensProp("isSelected"),
            eqProps("terminalDescription", x, action),
            x
          ),
        terminals
      );
    case "set":
      return action.terminals;
    case "connectedChanged":
      return map(
        (x) =>
          when(
            eqProps("serialNumber", action),
            set(lensProp("isConnected"), action.isConnected),
            x
          ),
        terminals
      );
    case "updateName":
      return map(
        (x) =>
          when(
            and(
              eqProps("serialNumber", action),
              eqProps("terminalDescription", action)
            ),
            set(lensProp("terminalDescription"), action.newTerminalDescription),
            x
          ),
        terminals
      );
  }
}

export const TerminalContext = createContext<ITerminal[]>([]);
export const TerminalActionsContext = createContext<Dispatch<TerminalActions>>(
  () => {
    throw new Error("TerminalActionsContext used outside of TerminalProvider");
  }
);

export function TerminalProvider({
  children,
}: {
  children: React.ReactNode | React.ReactNode[];
}) {
  const [terminals, dispatch] = useReducer(terminalReducer, [] as ITerminal[]);

  return (
    <TerminalContext.Provider value={terminals}>
      <TerminalActionsContext.Provider value={dispatch}>
        {children}
      </TerminalActionsContext.Provider>
    </TerminalContext.Provider>
  );
}
