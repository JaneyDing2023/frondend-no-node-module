"use client";

import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { IBaseResponse } from "@/types/IBaseResponse";

export async function uploadBillFile(
  merchantName: string,
  formData: FormData,
  progress: (value: number) => void,
  signal: AbortSignal,
  accessToken: string
): Promise<IBaseResponse> {
  try {
    const config: AxiosRequestConfig = {
      signal,
      data: formData,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      method: "POST",
      onUploadProgress: (x) => {
        progress(x.progress ?? 0);
      },
      url: `${process.env.NEXT_PUBLIC_VTPLUS_FILEUPLOAD_API_URL}/bills/${merchantName}`,
    };

    await axios.request(config);

    return {
      isSuccessful: true,
    };
  } catch (err) {
    if (axios.isCancel(err)) {
      return {
        isSuccessful: false,
        message: "File upload was cancelled.",
      };
    }

    if (err && err instanceof AxiosError && err.response) {
      if (err.response?.status === 401) {
        return {
          isSuccessful: false,
          message: "Not Authorized",
        };
      } else {
        return {
          isSuccessful: false,
          message: err.response.data.detail,
        };
      }
    }

    return {
      isSuccessful: false,
      message:
        err instanceof Error
          ? err.message
          : "Error occurred while attempting to upload the selected file.",
    };
  }
}
