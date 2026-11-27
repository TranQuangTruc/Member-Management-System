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

const MAX_REASON_LENGTH = 180;

// Rút gọn một dòng thông báo lỗi không kèm stack trace hoặc HTML.
const normalizeReasonText = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("<")) return "";

  if (/23505:\s*duplicate key/i.test(trimmed)) {
    if (/PK_Members|PK_.*Customers|PK_.*Partners/i.test(trimmed)) {
      return "Mã đăng nhập đã tồn tại trong hệ thống.";
    }
    if (/email/i.test(trimmed)) {
      return "Email đã tồn tại trong hệ thống.";
    }
    return "Dữ liệu bị trùng khóa duy nhất trong hệ thống.";
  }

  const tooLongMatch = trimmed.match(
    /22001:\s*value too long for type character varying\((\d+)\)/i,
  );
  if (tooLongMatch) {
    return `Dữ liệu vượt quá độ dài tối đa (${tooLongMatch[1]} ký tự).`;
  }

  const notNullMatch = trimmed.match(
    /23502:\s*null value in column "([^"]+)"/i,
  );
  if (notNullMatch) {
    return `Thiếu dữ liệu bắt buộc (${notNullMatch[1]}).`;
  }

  const fkMatch = trimmed.match(
    /23503:.*foreign key constraint "([^"]+)"/i,
  );
  if (fkMatch) {
    return `Dữ liệu tham chiếu không hợp lệ (${fkMatch[1]}).`;
  }

  // Với DeveloperExceptionPage của .NET, ưu tiên inner exception trước stack trace.
  const innerMatches = trimmed.match(
    /--->\s*[^\r\n:]+:\s*([^\r\n]+)/g,
  );
  let candidate = innerMatches?.length
    ? innerMatches[innerMatches.length - 1].replace(/^--->\s*/, "")
    : trimmed.split(/\r?\n\s*at\s+|\r?\nDETAIL:|\r?\nHEADERS\r?\n/i)[0];

  candidate = candidate
    .replace(/^(?:[\w.]+Exception(?:\s*\([^)]*\))?:\s*)+/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!candidate || /^An error occurred while saving the entity changes/i.test(candidate)) {
    return "";
  }
  return candidate.length > MAX_REASON_LENGTH
    ? `${candidate.slice(0, MAX_REASON_LENGTH - 3)}...`
    : candidate;
};

// Trích xuất lý do lỗi ngắn gọn từ response body (JSON ProblemDetails hoặc text .NET 500).
export const extractReasonFromBody = (body: unknown): string => {
  if (!body) return "";
  if (typeof body === "string") {
    const trimmed = body.trim();
    if (!trimmed || trimmed.startsWith("<")) return "";
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return extractReasonFromBody(JSON.parse(trimmed));
      } catch {
        return normalizeReasonText(trimmed);
      }
    }
    return normalizeReasonText(trimmed);
  }
  if (typeof body === "object") {
    const obj = body as Record<string, unknown>;
    if (obj.errors && typeof obj.errors === "object") {
      const firstError = Object.values(obj.errors as Record<string, unknown>)
        .flat()
        .find((item): item is string => typeof item === "string" && item.trim() !== "");
      if (firstError) return normalizeReasonText(firstError);
    }
    for (const key of ["detail", "message", "msg", "error", "title"]) {
      const value = obj[key];
      if (
        typeof value === "string" &&
        value.trim() &&
        !/^One or more validation errors occurred\.?$/i.test(value.trim())
      ) {
        return normalizeReasonText(value);
      }
    }
  }
  return "";
};

export const extractApiErrorReason = (error: unknown): string => {
  if (error instanceof ApiError) {
    return extractReasonFromBody(error.body);
  }
  if (error instanceof ApiStatusError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return normalizeReasonText(error.message);
  }
  return "";
};

export const formatApiToastError = (
  error: unknown,
  fallbackMessage: string,
): string => {
  if (error instanceof ApiStatusError) {
    return error.message || fallbackMessage;
  }
  const reason = extractApiErrorReason(error);
  if (!reason || reason === fallbackMessage) return fallbackMessage;
  return `${fallbackMessage}: ${reason}`;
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
  if (error instanceof ApiStatusError) {
    throw error;
  }
  if (error instanceof ApiError) {
    const reason = extractReasonFromBody(error.body);
    throw new ApiStatusError(
      reason ? `${fallbackMessage}: ${reason}` : fallbackMessage,
      error.status,
    );
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(fallbackMessage);
};

