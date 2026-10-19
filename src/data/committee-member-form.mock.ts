import defaultAvatar from "../assets/images/committee-member-avatar.png";
import { memberRecords } from "./customer-member.mock";

export type CommitteeMemberFormState = {
  loginCode: string;
  cardCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email: string;
  organisationName: string;
  organisationRole: string;
  position: string;
  terms: string[];
  attendanceRight: string;
  loginInfo: string;
  activityStatus: string;
  avatar: string;
};

export const committeeMemberTermOptions = [
  { label: "NK 1", value: "NK 1" },
  { label: "NK 2", value: "NK 2" },
];

export const committeeMemberGenderOptions = [
  { label: "Nam", value: "male" },
  { label: "Nữ", value: "female" },
];

export const committeeMemberAttendanceOptions = [
  { label: "Có", value: "yes" },
  { label: "Không", value: "no" },
];

export const committeeMemberActivityOptions = [
  { label: "Đang hoạt động", value: "active" },
  { label: "Ngưng hoạt động", value: "inactive" },
];

export const emptyCommitteeMemberForm: CommitteeMemberFormState = {
  loginCode: "",
  cardCode: "",
  fullName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  organisationName: "",
  organisationRole: "",
  position: "",
  terms: [],
  attendanceRight: "",
  loginInfo: "",
  activityStatus: "",
  avatar: "",
};

export const committeeMemberMockMembers: Record<
  string,
  Required<CommitteeMemberFormState>
> = {
  "1": {
    loginCode: "BCH26",
    cardCode: "1234567890",
    fullName: "Huỳnh Kim Ngân",
    dateOfBirth: "20/10/1995",
    gender: "female",
    phone: "098662630",
    email: "huynhkimngan@gmail.com",
    organisationName: "Hội tin học Thành phố Hồ Chí Minh",
    organisationRole: "Chủ tịch",
    position: "Chủ tịch",
    terms: ["NK 1", "NK 2"],
    attendanceRight: "no",
    loginInfo: "BCH26",
    activityStatus: "active",
    avatar: defaultAvatar,
  },
  "2": {
    loginCode: "BCH41",
    cardCode: "9876543210",
    fullName: "Nguyễn Văn An",
    dateOfBirth: "05/03/1988",
    gender: "male",
    phone: "0903123456",
    email: "nguyenvanan@gmail.com",
    organisationName: "Hội Sinh viên Đại học Bách Khoa",
    organisationRole: "Phó chủ tịch",
    position: "Phó chủ tịch",
    terms: ["NK 1"],
    attendanceRight: "yes",
    loginInfo: "BCH41",
    activityStatus: "inactive",
    avatar: "",
  },
};

/* API chưa có: tạo form tối thiểu cho các dòng mock còn lại để mọi action edit
   trên bảng đều mở được trang chỉnh sửa. */
memberRecords.forEach((record) => {
  if (committeeMemberMockMembers[record.id]) return;

  committeeMemberMockMembers[record.id] = {
    ...emptyCommitteeMemberForm,
    loginCode: record.code,
    fullName: record.name,
    email: record.email,
    organisationName: record.organisation,
    position: record.position,
    activityStatus: record.status,
    loginInfo: record.code,
    terms: ["NK 1"],
  };
});
