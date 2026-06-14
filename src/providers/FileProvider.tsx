"use client";

import { GetFileResult } from "@/types/Forms.types";
import { createContext, Dispatch, SetStateAction, useState } from "react";

type LoadableFile = GetFileResult & { isLoading: boolean };

export const FileContext = createContext<LoadableFile>({
  isLoading: true,
  isSuccessful: true,
  fileContent: "",
});
export const SetFileContext = createContext<
  Dispatch<SetStateAction<LoadableFile>>
>(() => {
  throw new Error("SetFileContext used outside of FileProvider");
});

export function FileProvider({
  children,
}: {
  children: React.ReactNode | React.ReactNode[];
}) {
  const [file, setFile] = useState<LoadableFile>({
    isLoading: true,
    isSuccessful: true,
    fileContent: "",
  });

  return (
    <SetFileContext.Provider value={setFile}>
      <FileContext.Provider value={file}>{children}</FileContext.Provider>
    </SetFileContext.Provider>
  );
}
