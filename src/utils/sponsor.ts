import type { SponsorCustomer, SponsorDisplayRecord, SponsorProfile, SponsorProfiles, SponsorRecord, SponsorSearchRecord } from "../types/typesDonation";
import { getProfile } from "../services/apiAuth";
import { search } from "../services/apiSearch";

// Dùng lại profile và request đang chạy trong cùng phiên mở trang Sponsor.
export const getSponsorProfile = (code: string, profiles: SponsorProfiles): Promise<SponsorProfile> => {
  const cached = profiles.get(code);
  if (cached) return cached;
  const request: Promise<SponsorProfile> = getProfile(code).then((profile) => {
    const result = {
      memberCode: profile.memberCode?.trim() ?? "",
      customerName: profile.fullName ?? "",
      email: profile.email ?? "",
    };
    if (result.memberCode) profiles.set(result.memberCode, request);
    return result;
  }).catch((error) => {
    profiles.delete(code);
    throw error;
  });
  profiles.set(code, request);
  return request;
};

// Bổ sung tên và email trong một lượt; cache gộp các mã thành viên trùng nhau.
export const loadSponsorProfiles = async (
  records: SponsorRecord[],
  profileCache: SponsorProfiles,
  signal?: AbortSignal,
): Promise<SponsorDisplayRecord[]> => {
  if (signal?.aborted) throw new DOMException("Đã hủy tải tài trợ.", "AbortError");
  return Promise.all(records.map(async (record) => {
    let profile: SponsorProfile | undefined;
    try {
      if (record.memberCode) profile = await getSponsorProfile(record.memberCode, profileCache);
    } catch (requestError) {
      if (signal?.aborted) throw requestError;
    }
    if (signal?.aborted) throw new DOMException("Đã hủy tải tài trợ.", "AbortError");
    return { ...record, customerName: profile?.customerName, email: profile?.email };
  }));
};

// Tải lựa chọn từ Search; chỉ lấy thêm trang khi số bản ghi vượt pageSize.
export const loadSponsorCustomers = async (signal: AbortSignal): Promise<SponsorCustomer[]> => {
  const pageSize = 1000;
  const customers: SponsorCustomer[] = [];
  const seenCodes = new Set<string>();
  let pageNumber = 1;
  while (true) {
    const records: SponsorSearchRecord[] = await search({ memberType: 0, pageNumber, pageSize, signal });
    const fresh = records.filter((record) => !seenCodes.has(record.loginCode));
    if (records.length && !fresh.length) throw new Error("Không thể tải đầy đủ danh sách người tài trợ.");
    fresh.forEach((record) => {
      seenCodes.add(record.loginCode);
      customers.push({ code: record.loginCode, name: record.memberName, email: record.email });
    });
    if (records.length < pageSize) return customers;
    pageNumber += 1;
  }
};
