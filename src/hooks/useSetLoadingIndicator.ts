import { LoadingActionsContext } from "@/providers/LoadingProvider";
import { useContext } from "react";

export function useSetLoadingIndicator() {
  const setLoadingState = useContext(LoadingActionsContext);

  return (isLoading: boolean, text: string = "Loading...") => {
    setLoadingState({ isLoading, text });
  };
}
