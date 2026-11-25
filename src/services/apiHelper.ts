import { ApiError, CancelablePromise } from "./generated";

// Lỗi HTTP kèm mã trạng thái để phân biệt 404 (không tìm thấy) và lỗi hệ thống khác
export class ApiStatusError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiStatusError";
    this.status = status;
  }
}

export const isNotFoundError = (error: unknown): boolean =>
  error instanceof ApiStatusError && error.status === 404;

export const isAbortError = (error: unknown): boolean =>
  Boolean(
    error &&
      typeof error === "object" &&
      "name" in error &&
      ((error as { name?: string }).name === "AbortError" ||
        (error as { name?: string }).name === "CancelError"),
  );

// Gắn tín hiệu AbortSignal vào CancelablePromise để hủy yêu cầu khi cần
export const withSignal = <T>(
  promise: CancelablePromise<T> | Promise<T>,
  signal?: AbortSignal,
): Promise<T> => {
  if (signal) {
    if (signal.aborted) {
      if ("cancel" in promise && typeof (promise as any).cancel === "function") {
        (promise as any).cancel();
      }
    } else {
      signal.addEventListener(
        "abort",
        () => {
          if (
            "cancel" in promise &&
            typeof (promise as any).cancel === "function"
          ) {
            (promise as any).cancel();
          }
        },
        { once: true },
      );
    }
  }
  return promise.catch((err) => {
    if (
      err &&
      typeof err === "object" &&
      (err.name === "CancelError" || err.name === "AbortError")
    ) {
      const abortError = new Error("The user aborted a request.");
      abortError.name = "AbortError";
      throw abortError;
    }
    throw err;
  }) as Promise<T>;
};

// Chuẩn hóa lỗi API giữa ApiError và các lỗi hệ thống khác
export const handleApiError = (
  error: unknown,
  fallbackMessage: string,
): never => {
  if (
    error &&
    typeof error === "object" &&
    ("name" in error || "message" in error)
  ) {
    const err = error as { name?: string; message?: string };
    if (err.name === "AbortError" || err.name === "CancelError") {
      const abortError = new Error("The user aborted a request.");
      abortError.name = "AbortError";
      throw abortError;
    }
    if (err instanceof TypeError) {
      throw error;
    }
  }
  if (error instanceof ApiError) {
    throw new ApiStatusError(fallbackMessage, error.status);
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(fallbackMessage);
};

