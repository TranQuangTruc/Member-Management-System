import type { StatusType } from "../components/Status/Status";

export type MemberStatus = "active" | "inactive";

export type MemberRecord = {
  id: string;
  code: string;
  name: string;
  email: string;
  organisation: string;
  position: string;
  status: MemberStatus;
};

export const memberStatusOptions = [
  "Tất cả",
  "Đang hoạt động",
  "Ngưng hoạt động",
];

export const memberStatusMap: Record<
  Exclude<MemberStatus, never>,
  { label: string; type: StatusType }
> = {
  active: { label: "Đang hoạt động", type: "success" },
  inactive: { label: "Ngưng hoạt động", type: "error" },
};

const figmaMembers: MemberRecord[] = [
  {
    id: "1",
    code: "BCH22",
    name: "Hội PloegerNoelani",
    email: "linhnguyen@gmail.com",
    organisation: "Công ty Gravlin Sibylle",
    position: "Chính phủ điện tử, hành chính công, dịch vụ công",
    status: "active",
  },
  {
    id: "2",
    code: "BCH16",
    name: "Hội CzelusniakRosana",
    email: "ngocanh@gmail.com",
    organisation: "Công ty Maifeld Penny",
    position: "Giao thông vận tải",
    status: "active",
  },
  {
    id: "3",
    code: "BCH34",
    name: "Hội GodinoKynthia",
    email: "trungtan@gmail.com",
    organisation: "Công ty Auckerman Deny",
    position: "Giáo dục, đào tạo",
    status: "inactive",
  },
  {
    id: "4",
    code: "BCH27",
    name: "Hội WosickRomola",
    email: "linhlan@gmail.com",
    organisation: "Công ty Riedel Caitrin",
    position: "Y tế",
    status: "active",
  },
  {
    id: "5",
    code: "BCH38",
    name: "Hội SuddithFreda",
    email: "minhluong@gmail.com",
    organisation: "Công ty Montori Perla",
    position: "Du lịch",
    status: "inactive",
  },
  {
    id: "6",
    code: "BCH23",
    name: "Hội DehaneyVerene",
    email: "hoanganh@gmail.com",
    organisation: "Công ty Uribazo Mommy",
    position: "Logistics",
    status: "active",
  },
];

/* API chưa có: dùng số lượng mẫu vừa đủ để kiểm tra phân trang. */
export const memberRecords: MemberRecord[] = Array.from(
  { length: 55 },
  (_, index) => {
    const source = figmaMembers[index % figmaMembers.length];
    const pageIndex = Math.floor(index / figmaMembers.length);

    if (index < figmaMembers.length) return source;

    return {
      ...source,
      id: `${source.id}-${pageIndex + 1}`,
      code: `BCH${String(index + 1).padStart(2, "0")}`,
    };
  },
);
