export type CommitteeMemberField = {
  label: string;
  value: string;
  required?: boolean;
};

export const personalFields: CommitteeMemberField[] = [
  { label: "Mã đăng nhập", value: "BCH26", required: true },
  { label: "Mã thẻ", value: "1234567890" },
  { label: "Họ và tên", value: "Huỳnh Kim Ngân", required: true },
  { label: "Ngày sinh", value: "20/10/1995" },
  { label: "Giới tính", value: "Nữ" },
  { label: "Số điện thoại", value: "098662630" },
  { label: "Email", value: "huynhkimngan@gmail.com", required: true },
];

export const organisationFields: CommitteeMemberField[] = [
  { label: "Tên đơn vị", value: "Hội tin học Thành phố Hồ Chí Minh" },
  { label: "Chức vụ", value: "Chủ tịch" },
];

export const positionFields: CommitteeMemberField[] = [
  { label: "Chức vụ", value: "Chủ tịch", required: true },
  { label: "Nhiệm kỳ", value: "NK 1     NK2", required: true },
];

export const accountFields: CommitteeMemberField[] = [
  { label: "Thông tin đăng nhập", value: "BCH26" },
];
