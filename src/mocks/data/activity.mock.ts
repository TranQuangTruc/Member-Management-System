import type { ActivityBackendDto } from "../../utils/mapper/mapperActivity";

export const initialActivities: ActivityBackendDto[] = [
  {
    eventId: 1,
    eventTitle: "Hội nghị Thường niên HCA 2026 & Kết nối Doanh nghiệp",
    eventStart: "2026-03-15T08:30:00Z",
    eventEnd: "2026-03-15T12:00:00Z",
    eventOrganizer: "Hội Tin học TP.HCM (HCA)",
    eventLocation: "Trung tâm Hội nghị 272, Quận 3, TP.HCM",
    eventAbstraction:
      "Tổng kết hoạt động năm qua và định hướng phát triển chuyển đổi số cho các doanh nghiệp hội viên trong năm 2026.",
    eventOptions: ["Hội viên chính thức", "Ban chấp hành"],
    joinEvents: [
      {
        memberCode: "BC1156",
        eventId: 1,
        registerDate: "2026-03-01T09:00:00Z",
        fullName: "Cường Nguyễn Viết",
        email: "cuongnv.tg@ut.edu.vn",
      },
      {
        memberCode: "BCH57",
        eventId: 1,
        registerDate: "2026-03-02T10:15:00Z",
        fullName: "Võ Phương Nghi",
        email: "phuongnghi@gmail.com",
      },
    ],
  },
  {
    eventId: 2,
    eventTitle: "Diễn đàn Công nghệ AI & An ninh mạng Việt Nam 2026",
    eventStart: "2026-04-10T13:30:00Z",
    eventEnd: "2026-04-10T17:30:00Z",
    eventOrganizer: "Ban Công nghệ HCA",
    eventLocation: "Khách sạn Rex Sài Gòn, Quận 1",
    eventAbstraction:
      "Thảo luận về ứng dụng AI tạo sinh (GenAI) trong tự động hóa quy trình và các giải pháp bảo vệ dữ liệu doanh nghiệp.",
    eventOptions: ["Hội viên doanh nghiệp", "Đối tác"],
    joinEvents: [],
  },
  {
    eventId: 3,
    eventTitle: "Chương trình Xúc tiến Thương mại ICT Quốc tế 2026",
    eventStart: "2026-05-20T09:00:00Z",
    eventEnd: "2026-05-22T17:00:00Z",
    eventOrganizer: "HCA & Sở Thông tin và Truyền thông",
    eventLocation: "Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7",
    eventAbstraction:
      "Gian hàng triển lãm và kết nối giao thương B2B giữa doanh nghiệp CNTT Việt Nam và các đối tác Nhật Bản, Hàn Quốc.",
    eventOptions: ["Tất cả hội viên"],
    joinEvents: [],
  },
  {
    eventId: 4,
    eventTitle: "Giải Quần vợt HCA Mở rộng Cup Mùa Hè 2026",
    eventStart: "2026-06-12T07:00:00Z",
    eventEnd: "2026-06-13T18:00:00Z",
    eventOrganizer: "CLB Thể thao HCA",
    eventLocation: "CLB Quần vợt Lan Anh, Quận 10",
    eventAbstraction:
      "Giao lưu thể thao nâng cao sức khỏe và tình gắn kết giữa lãnh đạo các đơn vị hội viên.",
    eventOptions: ["Tất cả hội viên"],
    joinEvents: [],
  },
  {
    eventId: 5,
    eventTitle: "Hội thảo: Tối ưu chi phí Hạ tầng Đám mây & DevOps",
    eventStart: "2026-07-08T14:00:00Z",
    eventEnd: "2026-07-08T16:30:00Z",
    eventOrganizer: "Ban Đào tạo HCA",
    eventLocation: "Hội trường lầu 2, Tòa nhà Alta Software",
    eventAbstraction:
      "Chia sẻ kinh nghiệm thực tế về FinOps và tối ưu kiến trúc Microservices cho startup công nghệ.",
    eventOptions: ["Hội viên cá nhân", "Hội viên doanh nghiệp"],
    joinEvents: [],
  },
  {
    eventId: 6,
    eventTitle: "Gala Chào đón Tân Hội viên & Kết nối Doanh nghiệp Trẻ",
    eventStart: "2026-08-25T18:00:00Z",
    eventEnd: "2026-08-25T21:30:00Z",
    eventOrganizer: "Văn phòng Hiệp hội HCA",
    eventLocation: "Gem Center, Quận 1, TP.HCM",
    eventAbstraction:
      "Lễ trao chứng nhận hội viên mới và tiệc giao lưu networking.",
    eventOptions: ["Tất cả hội viên"],
    joinEvents: [],
  },
];
