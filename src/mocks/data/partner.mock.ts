import type {
  CustomerPartner,
  IndividualPartner,
} from "../../services/generated";

export type PartnerMockItem = CustomerPartner | IndividualPartner;

export const initialPartners: PartnerMockItem[] = [
  {
    loginCode: "DT001",
    cardCode: "THE_DT01",
    nameVi: "Sở Thông tin và Truyền thông TP.HCM",
    headOffice: "TP.HCM",
    leaderEmail: "sott@hcm.gov.vn",
    isInternational: false,
    isOperating: true,
  },
  {
    loginCode: "DT002",
    cardCode: "THE_DT02",
    nameVi: "Hiệp hội Doanh nghiệp Nhật Bản (JBAH)",
    headOffice: "Tokyo, Nhật Bản",
    leaderEmail: "jbah@jbah.info",
    isInternational: true,
    isOperating: true,
  },
  {
    loginCode: "DT003",
    cardCode: "THE_DT03",
    nameVi: "Trung tâm Xúc tiến Thương mại và Đầu tư (ITPC)",
    headOffice: "TP.HCM",
    leaderEmail: "itpc@itpc.gov.vn",
    isInternational: false,
    isOperating: true,
  },
  {
    loginCode: "DT004",
    cardCode: "THE_DT04",
    fullName: "Ông James Anderson",
    email: "james.anderson@global.com",
    isInternational: true,
    isOperating: true,
  },
  {
    loginCode: "DT005",
    cardCode: "THE_DT05",
    fullName: "Bà Nguyễn Thị Thanh Hương",
    email: "huong.nguyen@invest.vn",
    isInternational: false,
    isOperating: true,
  },
  {
    loginCode: "DT006",
    cardCode: "THE_DT06",
    nameVi: "Tổ chức Hợp tác Quốc tế Đức (GIZ)",
    headOffice: "Berlin, Đức",
    leaderEmail: "giz-vietnam@giz.de",
    isInternational: true,
    isOperating: false,
  },
  {
    loginCode: "DT007",
    cardCode: "THE_DT07",
    nameVi: "Hiệp hội Phần mềm và Dịch vụ CNTT Việt Nam (VINASA)",
    headOffice: "Hà Nội",
    leaderEmail: "contact@vinasa.org.vn",
    isInternational: false,
    isOperating: true,
  },
];
