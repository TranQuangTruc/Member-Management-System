import type {
  GetSponsorsParams,
  SponsorHistoryParams,
  SponsorPayload,
  SponsorRecord,
  SponsorResult,
  SponsorYearParams,
} from "../types/typesDonation";
import { handleApiError, withSignal } from "./apiHelper";
import { SponsorService } from "./generated";

export const addSponsor = async (
  sponsor: FormData,
  signal?: AbortSignal,
): Promise<SponsorResult> => {
  // Thêm mới tài trợ với dữ liệu tệp đính kèm FormData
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

export const getSponsorHistory = async ({
  memberCode,
  quarter,
  year,
  signal,
}: SponsorHistoryParams): Promise<SponsorRecord[]> => {
  // Lấy lịch sử tài trợ theo quý và năm qua SponsorService
  try {
    const promise = SponsorService.getApiSponsor(
      memberCode.trim(),
      quarter,
      year,
    );
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy lịch sử tài trợ thất bại.");
  }
};

export const getSponsorHistoryByYear = async ({
  memberCode,
  year,
  signal,
}: SponsorYearParams): Promise<SponsorRecord[]> => {
  // Lấy lịch sử tài trợ cả năm qua SponsorService
  try {
    const promise = SponsorService.getApiSponsor1(memberCode.trim(), year);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy lịch sử tài trợ theo năm thất bại.");
  }
};

export const updateSponsor = async (
  sponsor: SponsorPayload & { id: number },
  signal?: AbortSignal,
): Promise<SponsorResult> => {
  // Cập nhật thông tin tài trợ qua SponsorService
  try {
    const promise = SponsorService.putApiSponsor(sponsor.id, sponsor as any);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Cập nhật tài trợ thất bại.");
  }
};

export const getListSponsor = async ({
  memberCode,
  from,
  to,
  searchText,
  pageNumber = 1,
  pageSize = 6,
  signal,
}: GetSponsorsParams): Promise<SponsorRecord[]> => {
  // Lấy danh sách tài trợ phân trang qua SponsorService
  try {
    const promise = SponsorService.getApiSponsorAdmin(
      from,
      to,
      memberCode.trim(),
      pageNumber,
      pageSize,
      searchText.trim() || "__@_@__",
    );
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách tài trợ thất bại.");
  }
};

export const getCountSponsor = async ({
  memberCode,
  from,
  to,
  searchText,
  signal,
}: Omit<GetSponsorsParams, "pageNumber" | "pageSize">): Promise<{
  count: number;
}> => {
  // Lấy tổng số lượng bản ghi tài trợ qua SponsorService
  try {
    const promise = SponsorService.getApiSponsorAdminCount(
      from,
      to,
      memberCode.trim(),
      searchText.trim() || "__@_@__",
    );
    const result = await withSignal(promise, signal);
    return typeof result === "number" ? { count: result } : result;
  } catch (error) {
    return handleApiError(error, "Lấy số lượng tài trợ thất bại.");
  }
};

export const deleteSponsor = async (
  id: number,
  signal?: AbortSignal,
): Promise<boolean> => {
  // Xóa bản ghi tài trợ theo ID qua SponsorService
  try {
    const promise = SponsorService.deleteApiSponsor(id);
    const result = await withSignal(promise, signal);
    return result !== false;
  } catch (error) {
    return handleApiError(error, "Xóa tài trợ thất bại.");
  }
};

export const downloadSponsor = async (
  id: number,
  fileName: string,
  signal?: AbortSignal,
): Promise<Blob> => {
  // Tải tệp đính kèm tài trợ theo ID và tên tệp
  const response = await fetch(
    `/api/Sponsor/download/${id}/${encodeURIComponent(fileName)}`,
    { method: "GET", signal },
  );
  if (!response.ok) {
    throw new Error(`Tải tệp tài trợ thất bại (HTTP ${response.status}).`);
  }
  return response.blob();
};
