export interface NotificationBackendDto {
  id: number;
  title: string;
  content: string;
  channel: "email" | "sms" | "app";
  status: "Sent" | "Pending" | "Failed";
  recipientIds: string[];
  createdDate: string;
  sendAt: string;
}

export const initialNotifications: NotificationBackendDto[] = [
  {
    id: 1,
    title: "Thông báo Họp Ban Chấp Hành Quý IV/2026",
    content: "Kính mời quý Anh/Chị tham dự cuộc họp định kỳ vào ngày 28/11/2026 tại Văn phòng Hội.",
    channel: "email",
    status: "Sent",
    recipientIds: ["BCH01", "BCH02", "BCH03"],
    createdDate: "2026-11-20T08:00:00Z",
    sendAt: "2026-11-20T08:30:00Z",
  },
  {
    id: 2,
    title: "Thư mời tham dự Diễn đàn Chuyển đổi số HCA 2026",
    content: "Ban tổ chức trân trọng kính mời Hội viên tham gia phiên thảo luận chuyên đề AI.",
    channel: "email",
    status: "Pending",
    recipientIds: ["DN001", "DN002", "DN003", "BCH01"],
    createdDate: "2026-11-22T07:00:00Z",
    sendAt: "2026-11-25T09:00:00Z",
  },
  {
    id: 3,
    title: "Nhắc nhở quyết toán Hội phí Thường niên năm 2026",
    content: "Văn phòng Hội xin thông báo rà soát nộp hội phí thường niên năm 2026 trước ngày 15/12.",
    channel: "email",
    status: "Sent",
    recipientIds: ["BCH02", "BCH03"],
    createdDate: "2026-11-15T09:00:00Z",
    sendAt: "2026-11-15T09:15:00Z",
  },
];

