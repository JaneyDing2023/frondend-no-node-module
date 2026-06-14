"use client";

import { authClient } from "@/app/[locale]/auth/client";
import { getApiKey } from "@/app/api/ApiKeyActions";
import { getApplicationKey } from "@/app/api/ApplicationKeyActions";
import { insertCustomerAccountFromCreditToken } from "@/app/api/CustomerAccountActions";
import {
  TerminalActionsContext,
  TerminalContext,
} from "@/providers/TerminalProvider";
import { ICreditTokenAccount } from "@/types/CreditTokenAccount";
import { Application } from "@/types/enums/Application";
import {
  IActivateTerminalResult,
  IBdsStatusResult,
  ITerminal,
  ITerminalMutationResult,
  ITerminalPaymentAction,
  ITerminalTokenAction,
  ITerminalTokenizeResult,
  ITerminalTransactionResult,
  ITokenActionStatus,
  ITransactionAction,
} from "@/types/terminal";
import { ITerminalAddResponse } from "@/types/terminal/ITerminalAddResponse";
import { ConnectionState } from "@/types/terminal/enums/ConnectionState";
import { DeviceType } from "@/types/terminal/enums/DeviceType";
import { TransactionErrorCode } from "@/types/terminal/enums/TransactionErrorCode";
import { TerminalActionStatus } from "@/types/terminal/enums/TransactionState";
import $ from "jquery";
import { equals, find, not, omit, partition, propEq, reduce } from "ramda";
import { useCallback, useContext, useEffect, useState } from "react";

// eslint-disable-next-line prefer-const
let connection: SignalR.Hub.Connection = undefined!;
// eslint-disable-next-line prefer-const
let connectionProxy: SignalR.Hub.Proxy = undefined!;

if (typeof window !== "undefined") {
  (window as Window & typeof globalThis & { jQuery: JQueryStatic }).jQuery = $;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("signalr");
  connection = $.hubConnection(`${process.env.NEXT_PUBLIC_TERMINAL_HUB_URL}`);
  connectionProxy = connection.createHubProxy("terminalHub");
}

async function isBdsAvailable(): Promise<IBdsStatusResult> {
  try {
    // If there is a 404 error on the new API Method, look at the old BDS 'Status' method.
    // This is so VT can get the Status of the installed BDS if it does not have the updated API method
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BDS_API_URL}/api/ConnectionStatus`
    );

    if (response.ok) {
      const data = await response.json();

      return {
        isAvailable: data.ServiceRunning && data.ConnectedDevices > 0,
        isServiceRunning: data.ServiceRunning,
        deviceType:
          data.ConnectedPinPadType === 0 ? DeviceType.Ingenico : DeviceType.PAX,
      };
    }

    return {
      isAvailable: false,
      isServiceRunning: false,
      deviceType: DeviceType.Ingenico,
    };
  } catch {
    return {
      isAvailable: false,
      isServiceRunning: false,
      deviceType: DeviceType.Ingenico,
    };
  }
}

/**
 * Provides state along with actions to start or cancel a transaction on a card terminal.
 * @returns An object to determine the state of the transaction, including data from a successful result or messages from a failure, and methods to start and cancel a transaction.
 */
export function useTransaction(): [
  actionStatus: ITransactionAction,
  startPayment: (
    terminal: ITerminal,
    request: ITerminalPaymentAction
  ) => Promise<void>,
  cancelPayment: (terminal: ITerminal) => void,
] {
  const [transactionActionStatus, setTransactionActionStatus] =
    useState<ITransactionAction>({
      status: TerminalActionStatus.NotStarted,
    });

  const clientReceiveMessageHandler = useCallback(
    (name: string, message: string) => {
      if (name === "PaymentStarted") {
        setTransactionActionStatus((value) => ({
          ...value,
          status: TerminalActionStatus.InProgress,
          message: message,
        }));
      } else if (name === "TerminalReset") {
        setTransactionActionStatus((value) => ({
          ...value,
          status: TerminalActionStatus.Cancelled,
          message: "The transaction has been cancelled on the terminal",
        }));
      } else if (name === "TerminalStatus") {
        const [category, submessage] = message.split(":");

        if (equals(category, "Payment Aborted")) {
          setTransactionActionStatus((value) => ({
            ...value,
            status: TerminalActionStatus.Failed,
            message:
              submessage.trim() ||
              "The payment was aborted due to an issue on the terminal.",
          }));
        }
      } else if (name === "TerminalInUse") {
        setTransactionActionStatus((value) => ({
          ...value,
          status: TerminalActionStatus.Failed,
          message:
            "The terminal is currently in use by another process. You may need to close and reopen Mobile Cashier on the terminal device.",
        }));
      } else {
        setTransactionActionStatus((value) => ({ ...value, message: message }));
      }
    },
    []
  );

  const paymentCompleteHandler = useCallback(
    (message: ITerminalTransactionResult) => {
      if (message.Successful) {
        setTransactionActionStatus({
          status: TerminalActionStatus.Success,
          cpcIndicator: message.CPCIndicator,
          message:
            "Transaction has completed successfully, getting the receipt.",
          transaction: {
            transactionId: message.TransactionId,
          },
        });
      } else if (message.ErrorCode === TransactionErrorCode.UserCancel) {
        setTransactionActionStatus({
          status: TerminalActionStatus.Cancelled,
          errorCode: message.ErrorCode,
          message: message.ErrorCodeDetails,
        });
      } else {
        setTransactionActionStatus({
          status: TerminalActionStatus.Failed,
          errorCode: message.ErrorCode,
          message: message.ErrorCodeDetails,
        });
      }
    },
    []
  );

  useEffect(() => {
    connectionProxy.on("ClientReceiveMessage", clientReceiveMessageHandler);
    connectionProxy.on("OnPaymentComplete", paymentCompleteHandler);

    return () => {
      connectionProxy.off("ClientReceiveMessage", clientReceiveMessageHandler);
      connectionProxy.off("OnPaymentComplete", paymentCompleteHandler);
    };
  }, [clientReceiveMessageHandler, paymentCompleteHandler]);

  const startPayment = useCallback(
    async (terminal: ITerminal, request: ITerminalPaymentAction) => {
      if (terminal.isLocal) {
        startPaymentWithBdsTerminal(request);
      } else {
        startPaymentWithHubTerminal(terminal.terminalDescription, request);
      }
    },
    []
  );

  async function startPaymentWithBdsTerminal(request: ITerminalPaymentAction) {
    const firstBill = request.billTransactions[0];

    setTransactionActionStatus({
      status: TerminalActionStatus.InProgress,
      message: "Sending payment information to the terminal...",
    });

    try {
      const result = await getApiKey();

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BDS_API_URL}/api/Transaction`,
        {
          body: JSON.stringify({
            ApiKey: result.apiKey,
            Application: "VirtualTerminal",
            Bills: request.billTransactions.map((b) => ({
              amount: b.amount,
              billType: b.billType,
              id1: b.id1,
              id2: b.id2,
              id3: b.id3,
              id4: b.id4,
            })),
            Merchant: request.merchantName,
            ProcessingMethod: request.processingMethod,
            PurchaseOrder: firstBill?.purchaseOrder,
            IsTaxExempt: firstBill?.isTaxExempt,
            TaxAmount: firstBill?.taxAmount,
            ReturnToken: false,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        }
      );

      if (!response.ok) {
        const message = await response.text();

        setTransactionActionStatus({
          status: TerminalActionStatus.Failed,
          message: message,
        });
        return;
      }

      const data = await response.json();

      if (!data.Successful || !data.TransactionId) {
        setTransactionActionStatus({
          status: TerminalActionStatus.Failed,
          message: data.ErrorCodeDetails || "Unknown error",
        });
        return;
      }

      setTransactionActionStatus({
        status: TerminalActionStatus.Success,
        message: "Transaction has completed successfully, getting the receipt.",
        transaction: {
          transactionId: data.TransactionId,
        },
      });
    } catch {
      setTransactionActionStatus({
        status: TerminalActionStatus.Failed,
        message:
          "Could not retrieve the necessary credentials to interface with the pin pad device.",
      });
    }
  }

  async function startPaymentWithHubTerminal(
    terminalDescription: string,
    request: ITerminalPaymentAction
  ): Promise<void> {
    const firstBill = request.billTransactions[0];

    setTransactionActionStatus({
      status: TerminalActionStatus.InProgress,
      message: "Sending payment information to the terminal...",
    });

    try {
      const result = await getApiKey();

      if (result.isSuccessful) {
        try {
          if (request.payor) {
            request.payor.phone = request.payor.phone
              ? request.payor.phone.replace(/\D/g, "")
              : "";
          }

          await connectionProxy.invoke("makePayment", {
            applicationId: request.isCardPresent
              ? Application.VirtualTerminal
              : Application.VirtualTerminalMOTO,
            apiKey: result.apiKey,
            terminalDescription,
            merchantName: request.merchantName,
            payor: request.payor,
            billTransactions: request.billTransactions.map((b) => ({
              amount: b.amount,
              billType: b.billType,
              identifier1: b.id1,
              identifier2: b.id2,
              identifier3: b.id3,
              identifier4: b.id4,
            })),
            orderId: request.orderId,
            purchaseOrder: firstBill?.purchaseOrder,
            isTaxExempt: firstBill?.isTaxExempt,
            taxAmount: firstBill?.taxAmount,
            isCardPresent: request.isCardPresent,
            useManualCardEntry: request.useManualCardEntry,
          });
        } catch {
          setTransactionActionStatus({
            status: TerminalActionStatus.Failed,
            errorCode: 1,
            message: `Error when sending payment request to terminal device`,
          });
        }
      }
    } catch {
      setTransactionActionStatus({
        status: TerminalActionStatus.Failed,
        errorCode: 1,
        message: "Failed to properly authenticate with the terminal.",
      });
    }
  }

  const cancelPayment = useCallback(async (terminal: ITerminal) => {
    if (terminal.isLocal) {
      cancelPaymentWithBdsTerminal();
    } else {
      cancelPaymentWithHubTerminal(terminal.terminalDescription);
    }
  }, []);

  async function cancelPaymentWithBdsTerminal() {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BDS_API_URL}/api/ApplicationAdmin/CancelTransaction`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        const result = await response.json();

        setTransactionActionStatus((value) => ({
          ...value,
          message: result.Message,
        }));
        return;
      }

      setTransactionActionStatus({
        status: TerminalActionStatus.Cancelled,
        message: "The transaction has been cancelled.",
      });
    } catch {
      setTransactionActionStatus((value) => ({
        ...value,
        message:
          "Failed to cancel the payment, please cancel from the terminal",
      }));
    }
  }

  async function cancelPaymentWithHubTerminal(terminalDescription: string) {
    try {
      await connectionProxy.invoke("resetTerminal", terminalDescription);

      setTransactionActionStatus({
        status: TerminalActionStatus.Cancelled,
        message: "Cancelling the transaction...",
      });
    } catch {
      setTransactionActionStatus((value) => ({
        ...value,
        message:
          "Failed to cancel the payment, please cancel from the terminal",
      }));
    }
  }

  return [transactionActionStatus, startPayment, cancelPayment];
}

/**
 * Provides state along with actions to start or cancel tokenization on a card terminal.
 * @param merchantName The string value of the merchant's name as defined in configuration.
 * @param merchantCustomerId The string value of the customer's ID as it is known by the merchant.
 * @returns An object to determine the state of the tokenization process, including messages from a failure, and methods to start and cancel tokenization.
 */
export function useToken(
  merchantName: string,
  customerId: number
): [
  actionStatus: ITokenActionStatus,
  startTokenization: (
    terminal: ITerminal,
    request: ITerminalTokenAction
  ) => Promise<void>,
  cancelTokenization: (terminal: ITerminal) => Promise<void>,
] {
  const [tokenActionStatus, setTokenActionStatus] =
    useState<ITokenActionStatus>({
      status: TerminalActionStatus.NotStarted,
    });

  async function createCustomerAccountFromToken(
    merchantName: string,
    customerId: number,
    account: ICreditTokenAccount
  ): Promise<void> {
    try {
      const result = await insertCustomerAccountFromCreditToken(
        merchantName,
        customerId,
        account
      );

      if (result.isSuccessful) {
        setTokenActionStatus({
          status: TerminalActionStatus.Success,
          paymentMethod: result.paymentMethod,
          message:
            "Succesfully created the token and saved it to the customer.",
        });
      } else {
        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message:
            result.message ||
            "There was an error saving token information to the customer.",
        });
      }
    } catch (error) {
      if (error instanceof Error) {
        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message: error.message,
        });
      }
    }
  }

  const clientReceiveMessageHandler = useCallback((name: string) => {
    if (name === "TerminalReset") {
      setTokenActionStatus((value) => ({
        ...value,
        status: TerminalActionStatus.Cancelled,
        message: "Tokenization has been cancelled on the terminal",
      }));
    }
  }, []);

  const createTokenHandler = useCallback(
    async (message: ITerminalTokenizeResult) => {
      if (message.Successful) {
        if (customerId) {
          await createCustomerAccountFromToken(merchantName, customerId, {
            expirationMonth: message.ReadDetails
              ? message.ReadDetails.ExpirationMonth
              : 0,
            expirationYear: message.ReadDetails
              ? message.ReadDetails.ExpirationYear
              : 0,
            token: message.Token,
            isDefault: false,
          });
        } else {
          setTokenActionStatus({
            status: TerminalActionStatus.Success,
            message: "Succesfully created the token.",
          });
        }
      } else if (message.ErrorCode === TransactionErrorCode.UserCancel) {
        setTokenActionStatus({
          status: TerminalActionStatus.Cancelled,
          message: "Canceled by the user",
        });
      } else {
        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message: message.ErrorCodeDetails,
        });
      }
    },
    [customerId, merchantName]
  );

  useEffect(() => {
    connectionProxy.on("OnCreateTokenComplete", createTokenHandler);
    connectionProxy.on("ClientReceiveMessage", clientReceiveMessageHandler);

    return () => {
      connectionProxy.off("OnCreateTokenComplete", createTokenHandler);
      connectionProxy.off("ClientReceiveMessage", clientReceiveMessageHandler);
    };
  }, [clientReceiveMessageHandler, createTokenHandler]);

  async function startTokenization(
    terminal: ITerminal,
    request: ITerminalTokenAction
  ) {
    if (terminal.isLocal) {
      startTokenizationWithBdsTerminal(request);
    } else {
      startTokenizationWithHubTerminal(terminal.terminalDescription, request);
    }
  }

  async function startTokenizationWithBdsTerminal(
    request: ITerminalTokenAction
  ) {
    setTokenActionStatus({ status: TerminalActionStatus.InProgress });

    try {
      const result = await getApiKey();

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BDS_API_URL}/api/Token`,
        {
          body: JSON.stringify({
            AccountHolder: {
              address: request.payor.address,
              businessName: request.payor.business,
              city: request.payor.city,
              country: request.payor.country,
              emailAddress: request.payor.email,
              firstName: request.payor.firstName,
              lastName: request.payor.lastName,
              middleName: request.payor.middleName,
              nameOnAccount: "",
              phoneNumber: request.payor.phone,
              postalCode: request.payor.postal,
              state: request.payor.state,
            },
            ApiKey: result.apiKey,
            Application: "VirtualTerminal",
            Merchant: merchantName,
            ProcessingMethod: request.processingMethod,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        }
      );

      if (!response.ok) {
        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message:
            "Error getting token. Please try again in a few minutes. If the problem persists please contact support.",
        });

        return;
      }

      const data = await response.json();

      if (!data.Successful) {
        // cancelled
        if (data.ErrorCode === 3) {
          setTokenActionStatus({
            status: TerminalActionStatus.Cancelled,
            message: "Canceled by user",
          });

          return;
        }
        // No Zip
        if (data.ErrorCode === 5) {
          setTokenActionStatus({
            status: TerminalActionStatus.Failed,
            message:
              data.errorCodeDetails ||
              "Error getting token. Please try again in a few minutes. If the problem persists please contact support.",
          });

          return;
        }

        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message:
            "Error getting token. Please try again in a few minutes. If the problem persists please contact support.",
        });

        return;
      }

      if (customerId) {
        await createCustomerAccountFromToken(merchantName, customerId, {
          accountNumber: data.ReadDetails.AccountLastFour,
          expirationMonth: data.ReadDetails
            ? data.ReadDetails.ExpirationMonth
            : 0,
          expirationYear: data.ReadDetails
            ? data.ReadDetails.ExpirationYear
            : 0,
          token: data.Token,
          isDefault: false,
        });
      } else {
        setTokenActionStatus({
          status: TerminalActionStatus.Success,
          message: "Succesfully created the token.",
        });
      }
    } catch {
      throw new Error(
        "Could not retrieve the necessary credentials to interface with the pin pad device."
      );
    }
  }

  // Sends a CreateToken request to the terminal hub for processing.
  async function startTokenizationWithHubTerminal(
    terminalDescription: string,
    request: ITerminalTokenAction
  ): Promise<void> {
    try {
      setTokenActionStatus({
        status: TerminalActionStatus.InProgress,
        message: "Sending information to the terminal...",
      });

      const result = await getApiKey();

      if (result.isSuccessful) {
        try {
          await connectionProxy.invoke("createToken", {
            payor: request.payor,
            merchantName,
            terminalDescription,
            apiKey: result.apiKey,
          });

          setTokenActionStatus({
            status: TerminalActionStatus.InProgress,
            message: "Follow the prompts on the terminal",
          });
        } catch {
          setTokenActionStatus({
            status: TerminalActionStatus.Failed,
            message:
              "There was an error sending the token request to the terminal",
          });
        }
      }
    } catch {
      setTokenActionStatus({
        status: TerminalActionStatus.Failed,
        message: "Failed to properly authenticate with the terminal.",
      });
    }
  }

  async function cancelTokenization(terminal: ITerminal) {
    if (terminal.isLocal) {
      cancelTokenizationWithBdsTerminal();
    } else {
      cancelTokenizationWithHubTerminal(terminal.terminalDescription);
    }
  }

  async function cancelTokenizationWithBdsTerminal() {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BDS_API_URL}/api/ApplicationAdmin/CancelToken`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        const message = await response.text();

        setTokenActionStatus({
          status: TerminalActionStatus.Failed,
          message,
        });

        return;
      }

      setTokenActionStatus({
        status: TerminalActionStatus.Success,
        message: "Tokenization has been cancelled.",
      });
    } catch {
      setTokenActionStatus((value) => ({
        ...value,
        message:
          "Failed to cancel tokenization, please cancel from the terminal.",
      }));
    }
  }

  async function cancelTokenizationWithHubTerminal(
    terminalDescription: string
  ) {
    try {
      await connectionProxy.invoke("resetTerminal", terminalDescription);

      setTokenActionStatus({
        status: TerminalActionStatus.Cancelled,
        message: "Cancelling tokenization...",
      });
    } catch {
      setTokenActionStatus((value) => ({
        ...value,
        message:
          "Failed to cancel tokenization, please cancel from the terminal",
      }));
    }
  }

  return [tokenActionStatus, startTokenization, cancelTokenization];
}

/**
 * Provides state and an update method to manage the currently selected terminal device.
 * @returns The state object and a method to update that state.
 */
export function useTerminal(): [
  selectedTerminal: ITerminal | undefined,
  switchToTerminal: (terminalDescription: string) => void,
] {
  const terminals = useContext(TerminalContext);
  const terminalDispatcher = useContext(TerminalActionsContext);
  const [selectedTerminal, setSelectedTerminal] = useState<
    ITerminal | undefined
  >();

  //set default terminal based on last connected date
  useEffect(() => {
    const currentTerminal = find((x) => x.isSelected, terminals);
    const defaultTerminal = currentTerminal
      ? currentTerminal
      : reduce(
          (recent: ITerminal | null, terminal: ITerminal) => {
            if (recent === null) {
              return terminal;
            }

            return terminal.isConnected &&
              new Date(recent.lastConnectedDateUTC) <
                new Date(terminal.lastConnectedDateUTC)
              ? terminal
              : recent;
          },
          null,
          terminals
        );

    if (defaultTerminal && not(equals(defaultTerminal, selectedTerminal))) {
      defaultTerminal.isSelected = true;

      setSelectedTerminal(defaultTerminal);
    } else if (!currentTerminal) {
      setSelectedTerminal(undefined);
    }
  }, [selectedTerminal, terminals]);

  async function switchToTerminal(terminalDescription: string): Promise<void> {
    try {
      await connectionProxy.invoke("switchToTerminal", terminalDescription);

      terminalDispatcher({ type: "select", terminalDescription });
    } catch {
      console.log(
        "Error switching terminal. Need to come back to this to see how we want to handle an error."
      );
    }
  }

  return [selectedTerminal, switchToTerminal];
}

/**
 * Provides state for connection to hub and the list of available terminals along with methods to activate, update, and remove terminals.
 * @param userName The string value that is the user's username as it is known by BillPay.
 * @returns The state of the hub connection, a list of terminals available to the user, and methods to activate, update, and remove terminals.
 */
export function useTerminalManager(
  userName: string
): [
  connectionStates: [
    bdsConnectionState: ConnectionState,
    hubConnectionState: ConnectionState,
  ],
  terminals: [bdsTerminals: ITerminal[], hubTerminals: ITerminal[]],
  activateTerminal: (
    terminalName: string,
    activationCode: string
  ) => Promise<IActivateTerminalResult>,
  updateTerminal: (
    terminal: ITerminal,
    oldTerminalDescription: string
  ) => Promise<ITerminalMutationResult>,
  removeTerminal: (terminal: ITerminal) => Promise<ITerminalMutationResult>,
] {
  const { data: session } = authClient.useSession();
  const terminals = useContext(TerminalContext);
  const terminalDispatcher = useContext(TerminalActionsContext);
  const [bdsConnectionState, setBdsConnectionState] = useState<ConnectionState>(
    ConnectionState.Disconnected
  );
  const [hubConnectionState, setHubConnectionState] = useState<ConnectionState>(
    ConnectionState.Disconnected
  );

  const getRegisteredHubTerminals = useCallback(async () => {
    try {
      const result: ITerminal[] = await connectionProxy.invoke(
        "getRegisteredTerminals"
      );

      terminalDispatcher({
        type: "replace",
        terminals: result,
      });
    } catch {
      terminalDispatcher({ type: "reset" });
    }
  }, [terminalDispatcher]);

  const terminalOfflineHandler = useCallback(
    (terminal: { Make: string; Model: string; SerialNumber: string }) =>
      terminalDispatcher({
        type: "connectedChanged",
        serialNumber: terminal.SerialNumber,
        isConnected: false,
      }),
    [terminalDispatcher]
  );

  const terminalOnlineHandler = useCallback(
    (terminal: { Make: string; Model: string; SerialNumber: string }) =>
      terminalDispatcher({
        type: "connectedChanged",
        serialNumber: terminal.SerialNumber,
        isConnected: true,
      }),
    [terminalDispatcher]
  );

  const createConnection = useCallback(
    async (userName: string): Promise<void> => {
      try {
        const result = await getApplicationKey();

        connectionProxy.connection.qs = {
          userName,
          apiKey: result.applicationKey,
        };

        connection.stateChanged((change: SignalR.StateChanged) => {
          setHubConnectionState(change.newState);
        });

        connection.disconnected(() => {
          setHubConnectionState(ConnectionState.Reconnecting);

          setTimeout(() => {
            try {
              connection.start();
            } catch (e) {
              console.error(e);
            }
          }, 5000);
        });

        connectionProxy.on("TerminalOffline", terminalOfflineHandler);
        connectionProxy.on("TerminalOnline", terminalOnlineHandler);

        // Start listening to the server.
        await connection.start();
      } catch {
        throw new Error("There was an error connecting to the terminal hub.");
      }
    },
    [terminalOfflineHandler, terminalOnlineHandler]
  );

  async function activateTerminal(
    terminalName: string,
    activationCode: string
  ): Promise<IActivateTerminalResult> {
    try {
      const result: ITerminalAddResponse = await connectionProxy.invoke(
        "registerUserWithTerminalValidation",
        {
          userName: userName,
          terminalName,
          activationCode,
        }
      );
      const terminal = omit(["isSuccess", "errors"], result);

      if (result.isSuccess) {
        terminalDispatcher({
          type: "add",
          terminal,
        });

        return {
          isSuccessful: true,
          terminal,
        };
      }

      return {
        isSuccessful: false,
        errors: result.errors,
      };
    } catch {
      return {
        isSuccessful: false,
        errors: [
          {
            memberName: "",
            message: "Error activating the terminal with your account.",
          },
        ],
      };
    }
  }

  async function updateTerminal(
    terminal: ITerminal,
    oldTerminalDescription: string
  ): Promise<ITerminalMutationResult> {
    if (terminal.isLocal) {
      return {
        isSuccessful: false,
        message:
          "Local terminals connected through BDS do not support being renamed.",
      };
    }

    try {
      await connectionProxy.invoke("updateTerminal", terminal);

      terminalDispatcher({
        type: "updateName",
        serialNumber: terminal.serialNumber,
        terminalDescription: oldTerminalDescription,
        newTerminalDescription: terminal.terminalDescription,
      });

      return {
        isSuccessful: true,
        message: "Successfully renamed the terminal",
      };
    } catch {
      return {
        isSuccessful: false,
        message: "There was an error attempting to rename the terminal.",
      };
    }
  }

  async function deleteTerminal(
    terminal: ITerminal
  ): Promise<ITerminalMutationResult> {
    if (terminal.isLocal) {
      return {
        isSuccessful: false,
        message:
          "Local terminals connected through BDS do not support being removed from your user account.",
      };
    }

    try {
      await connectionProxy.invoke(
        "unregisterUserFromTerminal",
        session?.user.userName,
        terminal.terminalDescription
      );

      terminalDispatcher({
        type: "remove",
        terminalDescription: terminal.terminalDescription,
        serialNumber: terminal.serialNumber,
      });

      return {
        isSuccessful: true,
        message: "Successfully removed the terminal from your user account.",
      };
    } catch {
      return {
        isSuccessful: false,
        message: "There was an error attempting to remove the terminal.",
      };
    }
  }

  useEffect(() => {
    createConnection(userName);

    return () => {
      connectionProxy.off("TerminalOffline", terminalOfflineHandler);
      connectionProxy.off("TerminalOnline", terminalOnlineHandler);
      connection.stop();
    };
  }, [
    createConnection,
    userName,
    terminalOfflineHandler,
    terminalOnlineHandler,
  ]);

  useEffect(() => {
    if (hubConnectionState === ConnectionState.Connected) {
      getRegisteredHubTerminals();
    }
  }, [hubConnectionState, getRegisteredHubTerminals]);

  useEffect(() => {
    const id = setInterval(async () => {
      if (equals(ConnectionState.Disconnected, bdsConnectionState)) {
        setBdsConnectionState(ConnectionState.Connecting);
      }

      const bdsResult = await isBdsAvailable();
      const bdsTerminal = terminals.find((x) => x.serialNumber === "bds");

      setBdsConnectionState(
        bdsResult.isServiceRunning
          ? ConnectionState.Connected
          : ConnectionState.Disconnected
      );

      if (!bdsResult.isServiceRunning) {
        terminalDispatcher({
          type: "remove",
          terminalDescription: "bds",
          serialNumber: "bds",
        });
      } else {
        if (bdsTerminal) {
          terminalDispatcher({
            type: "connectedChanged",
            serialNumber: "bds",
            isConnected: bdsResult.isAvailable,
          });
        } else {
          terminalDispatcher({
            type: "prepend",
            terminal: {
              deviceType: bdsResult.deviceType,
              isConnected: bdsResult.isAvailable,
              isLocal: true,
              isSelected: true,
              lastConnectedDateUTC: new Date().toISOString(),
              make: "bds",
              model: "bds",
              serialNumber: "bds",
              terminalDescription: "My Device",
              terminalUserId: 0,
            },
          });
        }
      }
    }, 10000);

    return () => {
      if (id) {
        clearInterval(id);
      }
    };
  }, [bdsConnectionState, terminalDispatcher, terminals]);

  return [
    [bdsConnectionState, hubConnectionState],
    partition(propEq("bds", "make"), terminals),
    activateTerminal,
    updateTerminal,
    deleteTerminal,
  ];
}
