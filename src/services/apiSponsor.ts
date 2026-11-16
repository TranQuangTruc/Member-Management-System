import type { GetSponsorsParams, SponsorHistoryParams, SponsorPayload, SponsorYearParams } from "../types/typesDonation";
import { checkSponsorNumbers, encodeMemberCode } from "../utils/validate/validateSponsor";

// Thêm tài trợ bằng các trường API hỗ trợ.
export const addSponsor = async (
  sponsor: SponsorPayload,
  signal?: AbortSignal,
): Promise<unknown> => {
  const response = await fetch("/api/Sponsor", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sponsor),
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
}: SponsorHistoryParams): Promise<unknown> => {
  const encodedCode = encodeMemberCode(memberCode);
  checkSponsorNumbers([quarter, year], "Quý và năm phải là số nguyên int32.");
  const response = await fetch(`/api/Sponsor/${encodedCode}/${quarter}/${year}`, {
    method: "GET",
    signal,
  });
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
}: SponsorYearParams): Promise<unknown> => {
  const encodedCode = encodeMemberCode(memberCode);
  checkSponsorNumbers([year], "Năm phải là số nguyên int32.");
  const response = await fetch(`/api/Sponsor/${encodedCode}/${year}`, {
    method: "GET",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Lấy lịch sử tài trợ theo năm thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Cập nhật tài trợ với cùng ID trong URL và body.
export const updateSponsor = async (
  sponsor: SponsorPayload & { id: number },
  signal?: AbortSignal,
): Promise<unknown> => {
  checkSponsorNumbers([sponsor.id], "ID tài trợ phải là số nguyên int32.");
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
  pageNumber = 1,
  pageSize = 6,
  signal,
}: GetSponsorsParams): Promise<unknown> => {
  const encodedCode = encodeMemberCode(memberCode);
  checkSponsorNumbers([pageNumber, pageSize], "Tham số phân trang phải là số nguyên dương.", true);

  const response = await fetch(
    `/api/Sponsor/admin/${encodedCode}/${pageNumber}/${pageSize}`,
    {
      method: "GET",
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(`Lấy danh sách tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Xóa tài trợ theo ID bản ghi.
export const deleteSponsor = async (
  id: number,
  signal?: AbortSignal,
): Promise<unknown> => {
  checkSponsorNumbers([id], "ID tài trợ phải là số nguyên int32.");
  const response = await fetch(`/api/Sponsor/${id}`, {
    method: "DELETE",
    signal,
  });
  if (!response.ok) {
    throw new Error(`Xóa tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

