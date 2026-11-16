import type { SponsorDisplayRecord, SponsorFormValues, SponsorPayload } from "../../types/typesDonation";
import { formatDate } from "../date";
import { formatDateForInput } from "../formatCustomer";
import { isInt32 } from "../validate/validateSponsor";

// Kiểm tra và chuyển dữ liệu tài trợ sang dữ liệu hiển thị.
export const mapSponsorList = (data: unknown): SponsorDisplayRecord[] => {
  if (!Array.isArray(data)) throw new Error("Danh sách tài trợ trả về không hợp lệ.");
  return data.map((value: unknown) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Bản ghi tài trợ không hợp lệ.");
    }
    const { id, memberCode, quantity, unitPrice, sponsorContent, sponsorDate } = value as Record<string, unknown>;
    if (!isInt32(id) ||
      (memberCode !== undefined && memberCode !== null && typeof memberCode !== "string") ||
      (quantity !== undefined && !isInt32(quantity)) ||
      (unitPrice !== undefined && (typeof unitPrice !== "number" || !Number.isFinite(unitPrice))) ||
      (sponsorContent !== undefined && sponsorContent !== null && typeof sponsorContent !== "string") ||
      (sponsorDate !== undefined && (typeof sponsorDate !== "string" || !Number.isFinite(Date.parse(sponsorDate))))) {
      throw new Error("Thông tin tài trợ trả về không hợp lệ.");
    }
    return {
      id, memberCode, quantity, unitPrice, sponsorContent, sponsorDate,
      // Giữ ngày lịch từ API, tránh đổi ngày theo múi giờ trình duyệt.
      date: sponsorDate ? formatDate(`${formatDateForInput(sponsorDate)}T00:00:00`) : undefined,
    };
  });
};

// Ghép mã thành viên từ profile với dữ liệu form để gửi API.
export const mapSponsorForm = (values: SponsorFormValues, memberCode: unknown): SponsorPayload => {
  if (typeof memberCode !== "string" || !memberCode.trim()) {
    throw new Error("Không xác định được mã thành viên.");
  }
  if (memberCode.trim().length > 5) throw new Error("Mã thành viên tối đa 5 ký tự.");
  return {
    memberCode: memberCode.trim(),
    quantity: Number(values.quantity),
    unitPrice: Number(values.unitPrice),
    sponsorContent: values.sponsorContent.trim(),
    sponsorDate: new Date(values.sponsorDate).toISOString(),
  };
};
