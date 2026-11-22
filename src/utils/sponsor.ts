import type {
  SponsorCustomer,
  SponsorSearchRecord,
} from "../types/typesDonation";
import { search } from "../services/apiSearch";

// Tải lựa chọn từ Search; chỉ lấy thêm trang khi số bản ghi vượt pageSize.
export const loadSponsorCustomers = async (
  signal: AbortSignal,
): Promise<SponsorCustomer[]> => {
  const pageSize = 1000;
  const customers: SponsorCustomer[] = [];
  const seenCodes = new Set<string>();
  let pageNumber = 1;
  while (true) {
    const records: SponsorSearchRecord[] = await search({
      memberType: 0,
      pageNumber,
      pageSize,
      signal,
    });
    const fresh = records.filter((record) => !seenCodes.has(record.loginCode));
    if (records.length && !fresh.length)
      throw new Error("Không thể tải đầy đủ danh sách người tài trợ.");
    fresh.forEach((record) => {
      seenCodes.add(record.loginCode);
      customers.push({
        code: record.loginCode,
        name: record.memberName,
        email: record.email,
      });
    });
    if (records.length < pageSize) return customers;
    pageNumber += 1;
  }
};
