import type { SponsorPayload } from "../types/typesDonation";

// Thêm tài trợ bằng các trường API hỗ trợ.
export const addSponsor = async (
  sponsor: SponsorPayload,
  signal?: AbortSignal,
): Promise<unknown> => {
  const res = await fetch("/api/Sponsor", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sponsor),
    signal,
  });
  if (!res.ok) {
    throw new Error(`Thêm tài trợ thất bại (HTTP ${res.status}).`);
  }
  return readSponsorBody(res);
};

export interface SponsorHistoryParams {
  memberCode: string;
  quarter: number;
  year: number;
  signal?: AbortSignal;
}

// Lấy lịch sử tài trợ theo mã thành viên, quý và năm.
export const getSponsorHistory = async ({
  memberCode,
  quarter,
  year,
  signal,
}: SponsorHistoryParams): Promise<unknown> => {
  const code = encodeMemberCode(memberCode);
  if (![quarter, year].every(isInt32)) {
    throw new Error("Quý và năm phải là số nguyên int32.");
  }
  const res = await fetch(`/api/Sponsor/${code}/${quarter}/${year}`, {
    method: "GET",
    signal,
  });
  if (!res.ok) {
    throw new Error(`Lấy lịch sử tài trợ thất bại (HTTP ${res.status}).`);
  }
  return readSponsorBody(res);
};

// Cập nhật tài trợ với cùng ID trong URL và body.
export const updateSponsor = async (
  sponsor: SponsorPayload & { id: number },
  signal?: AbortSignal,
): Promise<unknown> => {
  if (!isInt32(sponsor.id)) {
    throw new Error("ID tài trợ phải là số nguyên int32.");
  }
  const res = await fetch(`/api/Sponsor/${sponsor.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sponsor),
    signal,
  });
  if (!res.ok) {
    throw new Error(`Cập nhật tài trợ thất bại (HTTP ${res.status}).`);
  }
  return readSponsorBody(res);
};

export interface GetSponsorsParams {
  memberCode: string;
  pageNumber?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

// Lấy danh sách tài trợ phân trang theo mã thành viên được cung cấp.
export const getListSponsor = async ({
  memberCode,
  pageNumber = 1,
  pageSize = 6,
  signal,
}: GetSponsorsParams): Promise<unknown[]> => {
  const code = encodeMemberCode(memberCode);
  if (![pageNumber, pageSize].every((value) => isInt32(value) && value > 0)) {
    throw new Error("Tham số phân trang phải là số nguyên dương.");
  }

  const res = await fetch(
    `/api/Sponsor/admin/${code}/${pageNumber}/${pageSize}`,
    {
      method: "GET",
      signal,
    },
  );
  if (!res.ok) {
    throw new Error(`Lấy danh sách tài trợ thất bại (HTTP ${res.status}).`);
  }
  const data: unknown = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("API tài trợ trả về cấu trúc chưa được xác minh.");
  }

  // GET thực tế mới trả []; chờ bản ghi thật trước khi khai báo DTO response và mapper UI.
  return data;
};

// Xóa tài trợ theo ID bản ghi.
export const deleteSponsor = async (
  id: number,
  signal?: AbortSignal,
): Promise<unknown> => {
  if (!isInt32(id)) {
    throw new Error("ID tài trợ phải là số nguyên int32.");
  }
  const res = await fetch(`/api/Sponsor/${id}`, {
    method: "DELETE",
    signal,
  });
  if (!res.ok) {
    throw new Error(`Xóa tài trợ thất bại (HTTP ${res.status}).`);
  }
  return readSponsorBody(res);
};

// Mã phải do nơi gọi cung cấp, không suy ra từ ID bản ghi tài trợ.
const encodeMemberCode = (memberCode: string) => {
  const code = memberCode.trim();
  if (!code) throw new Error("Cần cung cấp mã thành viên để lấy danh sách tài trợ.");
  return encodeURIComponent(code);
};

// Swagger khai báo các tham số số nguyên theo định dạng int32.
const isInt32 = (value: number) =>
  Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;

// Giữ nguyên JSON/text hoặc body rỗng khi chưa xác minh schema response Sponsor.
const readSponsorBody = async (res: Response): Promise<unknown> => {
  const result = await res.text();
  if (!result.trim()) return undefined;
  try {
    return JSON.parse(result) as unknown;
  } catch {
    return result;
  }
};
