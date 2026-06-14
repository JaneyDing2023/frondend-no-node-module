import { FileContext, SetFileContext } from "@/providers/FileProvider";
import { useContext } from "react";

export function useFile() {
  return useContext(FileContext);
}

export function useSetFile() {
  return useContext(SetFileContext);
}
