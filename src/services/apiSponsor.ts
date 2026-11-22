import type {
  GetSponsorsParams,
  SponsorHistoryParams,
  SponsorPayload,
  SponsorRecord,
  SponsorResult,
  SponsorYearParams,
} from "../types/typesDonation";

// Thêm tài trợ bằng các trường API hỗ trợ.
export const addSponsor = async (
  sponsor: FormData,
  signal?: AbortSignal,
): Promise<SponsorResult> => {
  const response = await fetch("/api/Sponsor", {
    method: "POST",
    body: sponsor,
    signal,
  });
  if (!response.ok) {
    throw new Error(`Thêm tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Lấy lịch sử tài trợ theo mã thành viên, quý và năm.
export const getSponsorHistory = async ({
  memberCode,
  quarter,
  year,
  signal,
}: SponsorHistoryParams): Promise<SponsorRecord[]> => {
  const encodedCode = encodeURIComponent(memberCode.trim());
  const response = await fetch(
    `/api/Sponsor/${encodedCode}/${quarter}/${year}`,
    {
      method: "GET",
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(`Lấy lịch sử tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Lấy lịch sử tài trợ của thành viên theo năm.
export const getSponsorHistoryByYear = async ({
  memberCode,
  year,
  signal,
}: SponsorYearParams): Promise<SponsorRecord[]> => {
  const encodedCode = encodeURIComponent(memberCode.trim());
  const response = await fetch(`/api/Sponsor/${encodedCode}/${year}`, {
    method: "GET",
    signal,
  });
  if (!response.ok) {
    throw new Error(
      `Lấy lịch sử tài trợ theo năm thất bại (HTTP ${response.status}).`,
    );
  }
  return response.json();
};

// Cập nhật tài trợ với cùng ID trong URL và body.
export const updateSponsor = async (
  sponsor: SponsorPayload & { id: number },
  signal?: AbortSignal,
): Promise<SponsorResult> => {
  const response = await fetch(`/api/Sponsor/${sponsor.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sponsor),
    signal,
  });
  if (!response.ok) {
    throw new Error(`Cập nhật tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Lấy danh sách tài trợ phân trang theo mã thành viên được cung cấp.
export const getListSponsor = async ({
  memberCode,
  from,
  to,
  searchText,
  pageNumber = 1,
  pageSize = 6,
  signal,
}: GetSponsorsParams): Promise<SponsorRecord[]> => {
  const encodedCode = encodeURIComponent(memberCode.trim());

  const response = await fetch(
    `/api/Sponsor/admin/${encodeURIComponent(from)}/${encodeURIComponent(to)}/${encodedCode}/${pageNumber}/${pageSize}?${new URLSearchParams({ searchText: searchText.trim() || "__@_@__" })}`,
    {
      method: "GET",
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(
      `Lấy danh sách tài trợ thất bại (HTTP ${response.status}).`,
    );
  }
  return response.json();
};

// Lấy tổng số bản ghi theo cùng điều kiện của danh sách tài trợ.
export const getCountSponsor = async ({
  memberCode,
  from,
  to,
  searchText,
  signal,
}: Omit<GetSponsorsParams, "pageNumber" | "pageSize">): Promise<{
  count: number;
}> => {
  const response = await fetch(
    `/api/Sponsor/admin/count/${encodeURIComponent(from)}/${encodeURIComponent(to)}/${encodeURIComponent(memberCode.trim())}?${new URLSearchParams({ searchText: searchText.trim() || "__@_@__" })}`,
    { method: "GET", signal },
  );
  if (!response.ok) {
    throw new Error(`Lấy số lượng tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Xóa tài trợ theo ID bản ghi.
export const deleteSponsor = async (
  id: number,
  signal?: AbortSignal,
): Promise<boolean> => {
  const response = await fetch(`/api/Sponsor/${id}`, {
    method: "DELETE",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Xóa tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Tải tệp đính kèm theo ID tài trợ và tên tệp
export const downloadSponsor = async (
  id: number,
  fileName: string,
  signal?: AbortSignal,
): Promise<Blob> => {
  const response = await fetch(
    `/api/Sponsor/download/${id}/${encodeURIComponent(fileName)}`,
    { method: "GET", signal },
  );
  if (!response.ok) {
    throw new Error(`Tải tệp tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.blob();
};
