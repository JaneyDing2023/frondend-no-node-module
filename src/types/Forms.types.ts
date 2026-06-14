export type GetFileResult<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      fileContent: string;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
