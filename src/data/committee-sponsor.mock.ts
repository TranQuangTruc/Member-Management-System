import { memberRecords } from "./committee.mock";

export type SponsorRecord = {
  id: string;
  date: string;
  content: string;
  product: string;
  unit: string;
  quantity: number;
  amount: number;
  recipient: string;
  note: string;
  attachmentUrl?: string;
};

export const sponsorRecords: Record<string, SponsorRecord[]> = {
  "1": [
    { id: "1-1", date: "2022-01-14", content: "Ủng hộ ABC Corporation", product: "Hiện kim", unit: "VNĐ", quantity: 1, amount: 50000000, recipient: "Người dùng 1", note: "Xem file đính kèm" },
    { id: "1-2", date: "2021-10-12", content: "Ủng hộ ABC Corporation", product: "Khẩu trang", unit: "Hộp", quantity: 136, amount: 50000000, recipient: "Người dùng 2", note: "Xem file đính kèm" },
    { id: "1-3", date: "2021-10-14", content: "Ủng hộ XYZ Company", product: "Khẩu trang", unit: "Hộp", quantity: 136, amount: 50000000, recipient: "Người dùng 2", note: "Xem file đính kèm" },
    { id: "1-4", date: "2021-10-15", content: "Ủng hộ XYZ Company", product: "Khẩu trang", unit: "Hộp", quantity: 136, amount: 50000000, recipient: "Người dùng 2", note: "Xem file đính kèm" },
    { id: "1-5", date: "2021-10-18", content: "Ủng hộ DEF JSC", product: "Khẩu trang", unit: "Hộp", quantity: 136, amount: 50000000, recipient: "Người dùng 2", note: "Xem file đính kèm" },
    { id: "1-6", date: "2022-01-14", content: "Ủng hộ GHI Limited", product: "Gạo", unit: "Kg", quantity: 150, amount: 50000000, recipient: "Người dùng", note: "Xem file đính kèm" },
  ],
  "2": [
    { id: "2-1", date: "2021-09-05", content: "Ủng hộ ABC Corporation", product: "Bút", unit: "Cây", quantity: 500, amount: 12500000, recipient: "Người dùng 3", note: "Xem file đính kèm" },
    { id: "2-2", date: "2021-09-20", content: "Ủng hộ XYZ Company", product: "Sách", unit: "Bộ", quantity: 80, amount: 24000000, recipient: "Người dùng 4", note: "Xem file đính kèm" },
  ],
};

/* Lấy lịch sử tài trợ theo ID, tạo dữ liệu mẫu cho các hội viên còn lại. */
export const getSponsorHistoryForMember = (memberId?: string): SponsorRecord[] => {
  const member = memberRecords.find((record) => record.id === memberId);
  if (!member) return [];

  const existingRecords = sponsorRecords[member.id];
  if (existingRecords) return existingRecords;

  return [
    {
      id: `${member.id}-sponsor-1`,
      date: "2022-06-15",
      content: `Tài trợ từ ${member.organisation}`,
      product: "Hiện kim",
      unit: "VNĐ",
      quantity: 1,
      amount: 10000000 + member.id.length * 1000000,
      recipient: member.name,
      note: "Xem file đính kèm",
    },
    {
      id: `${member.id}-sponsor-2`,
      date: "2021-10-20",
      content: `Hỗ trợ chương trình của ${member.organisation}`,
      product: "Khẩu trang",
      unit: "Hộp",
      quantity: 100 + member.id.length,
      amount: 0,
      recipient: member.name,
      note: "Xem file đính kèm",
    },
  ];
};
