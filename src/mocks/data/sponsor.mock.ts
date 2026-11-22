export interface SponsorBackendDto {
  id: number;
  memberCode: string;
  memberName: string;
  quantity: number;
  unitPrice: number;
  sponsorContent: string;
  productName: string;
  unitCalculation: string;
  sponsorDate: string;
  files: string[];
  recipient?: string;
  createdDate?: string;
  updatedDate?: string;
}

export const initialSponsors: SponsorBackendDto[] = [
  {
    id: 1,
    memberCode: "DN001",
    memberName: "Công ty Cổ phần Phần mềm FPT",
    quantity: 1,
    unitPrice: 50000000,
    sponsorContent: "Tài trợ Kim Cương Diễn đàn Chuyển đổi số HCA 2026",
    productName: "Hiện kim",
    unitCalculation: "VNĐ",
    sponsorDate: "2026-03-15T09:00:00Z",
    files: ["/app/Uploads/Sponsors/1/bien-ban-tai-tro-fpt-2026.pdf"],
    recipient: "Ban Thư ký HCA",
    createdDate: "2026-03-15T09:00:00Z",
    updatedDate: "2026-03-15T09:00:00Z",
  },
  {
    id: 2,
    memberCode: "DN002",
    memberName: "Tập đoàn Công nghệ CMC",
    quantity: 50,
    unitPrice: 1000000,
    sponsorContent: "Tài trợ áo đồng phục và quà tặng Hội thao HCA 2026",
    productName: "Áo đồng phục & Túi vải",
    unitCalculation: "Bộ",
    sponsorDate: "2026-04-20T14:30:00Z",
    files: ["/app/Uploads/Sponsors/2/cmc-hoi-thao.pdf"],
    recipient: "Ban Phong trào",
    createdDate: "2026-04-20T14:30:00Z",
    updatedDate: "2026-04-20T14:30:00Z",
  },
  {
    id: 3,
    memberCode: "BCH01",
    memberName: "TS. Nguyễn Anh Tuấn",
    quantity: 1,
    unitPrice: 20000000,
    sponsorContent: "Ủng hộ Quỹ học bổng Tài năng trẻ Công nghệ HCA",
    productName: "Hiện kim",
    unitCalculation: "VNĐ",
    sponsorDate: "2026-05-10T08:00:00Z",
    files: ["/app/Uploads/Sponsors/3/giay-xac-nhan-hoc-bong.pdf"],
    recipient: "Ban Khuyến học",
    createdDate: "2026-05-10T08:00:00Z",
    updatedDate: "2026-05-10T08:00:00Z",
  },
  {
    id: 4,
    memberCode: "DN003",
    memberName: "Công ty TNHH Phần mềm DTS",
    quantity: 100,
    unitPrice: 350000,
    sponsorContent: "Tài trợ tài liệu và sổ tay hội thảo AI Summit 2026",
    productName: "Sổ tay cao cấp",
    unitCalculation: "Cuốn",
    sponsorDate: "2026-08-12T10:15:00Z",
    files: ["/app/Uploads/Sponsors/4/hop-dong-tai-tro-dts.pdf"],
    recipient: "Ban Đối ngoại",
    createdDate: "2026-08-12T10:15:00Z",
    updatedDate: "2026-08-12T10:15:00Z",
  },
  {
    id: 5,
    memberCode: "DT001",
    memberName: "Hội Tin học tỉnh Bình Dương",
    quantity: 1,
    unitPrice: 15000000,
    sponsorContent: "Tài trợ chi phí gian hàng Kết nối Giao thương Vùng",
    productName: "Hiện kim",
    unitCalculation: "VNĐ",
    sponsorDate: "2026-09-05T16:00:00Z",
    files: ["/app/Uploads/Sponsors/5/xac-nhan-binh-duong.pdf"],
    recipient: "Ban Tổ chức",
    createdDate: "2026-09-05T16:00:00Z",
    updatedDate: "2026-09-05T16:00:00Z",
  },
  {
    id: 6,
    memberCode: "BCH02",
    memberName: "ThS. Lê Thị Phương Thảo",
    quantity: 1,
    unitPrice: 10000000,
    sponsorContent: "Ủng hộ giải thưởng Cuộc thi Khởi nghiệp Sinh viên",
    productName: "Hiện kim",
    unitCalculation: "VNĐ",
    sponsorDate: "2026-10-18T09:30:00Z",
    files: [],
    recipient: "Ban Khởi nghiệp",
    createdDate: "2026-10-18T09:30:00Z",
    updatedDate: "2026-10-18T09:30:00Z",
  },
];

