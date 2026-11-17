import type { SponsorDisplayRecord, SponsorFormValues, SponsorPayload, SponsorRecord } from "../../types/typesDonation";
import { formatDate } from "../date";
import { formatDateForInput } from "../formatCustomer";

// Chuyển dữ liệu API sang UI và giữ nguyên ngày lịch của bản ghi.
export const mapSponsorList = (records: SponsorRecord[]): SponsorDisplayRecord[] =>
  records.map(({ id, memberCode, quantity, unitPrice, sponsorContent, sponsorDate }) => ({
    id, memberCode, quantity, unitPrice, sponsorContent, sponsorDate,
    date: sponsorDate ? formatDate(`${formatDateForInput(sponsorDate)}T00:00:00`) : undefined,
  }));

// Ghép mã thành viên từ profile với dữ liệu form để gửi API.
export const mapSponsorForm = (values: SponsorFormValues, memberCode: string): SponsorPayload => ({
  memberCode: memberCode.trim(),
  quantity: Number(values.quantity),
  unitPrice: Number(values.unitPrice),
  sponsorContent: values.sponsorContent.trim(),
  sponsorDate: new Date(values.sponsorDate).toISOString(),
});
