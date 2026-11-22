export interface MemberFeeBackendDto {
  year: number;
  amountMoney: number;
  userUpdate: string;
  memberLoginCode: string;
  createdDate?: string;
  updatedDate?: string;
}

export interface PaymentBackendDto {
  year: number;
  loginCode: string;
  paymentDate: string;
  amountMoney: number;
  billNumber: string;
  note: string;
  memberName?: string;
}

export interface PaymentStatusDto {
  year: number;
  amountOfMoney: number;
  isPaid: boolean;
}

export interface AdminMemberFeeRecord {
  id: number;
  year: number;
  memberCode: string;
  memberName: string;
  amountMoney: number;
  payingFeeDate: string;
  payingContent: string | null;
  billNumber: string;
  isPaid: boolean;
}

export const initialMemberFees: MemberFeeBackendDto[] = [
  {
    year: 2024,
    amountMoney: 1500000,
    userUpdate: "cuongnv.tg@ut.edu.vn",
    memberLoginCode: "BCH01",
    createdDate: "2024-01-05T08:00:00Z",
    updatedDate: "2024-01-05T08:00:00Z",
  },
  {
    year: 2025,
    amountMoney: 1800000,
    userUpdate: "cuongnv.tg@ut.edu.vn",
    memberLoginCode: "BCH01",
    createdDate: "2025-01-06T08:00:00Z",
    updatedDate: "2025-01-06T08:00:00Z",
  },
  {
    year: 2026,
    amountMoney: 2000000,
    userUpdate: "vophuongnghi@gmail.com",
    memberLoginCode: "BCH02",
    createdDate: "2026-01-08T08:00:00Z",
    updatedDate: "2026-01-08T08:00:00Z",
  },
  {
    year: 2027,
    amountMoney: 2500000,
    userUpdate: "cuongnv.tg@ut.edu.vn",
    memberLoginCode: "BCH01",
    createdDate: "2026-11-20T08:00:00Z",
    updatedDate: "2026-11-20T08:00:00Z",
  },
];

export const initialPayments: PaymentBackendDto[] = [
  {
    year: 2024,
    loginCode: "BCH01",
    paymentDate: "2024-02-15T09:00:00Z",
    amountMoney: 1500000,
    billNumber: "HD-HCA-2024-011",
    note: "Nộp hội phí BCH 2024 qua Vietcombank",
    memberName: "TS. Nguyễn Anh Tuấn",
  },
  {
    year: 2024,
    loginCode: "BCH02",
    paymentDate: "2024-02-20T10:30:00Z",
    amountMoney: 1500000,
    billNumber: "HD-HCA-2024-018",
    note: "Nộp hội phí BCH 2024 qua Techcombank",
    memberName: "ThS. Lê Thị Phương Thảo",
  },
  {
    year: 2025,
    loginCode: "BCH01",
    paymentDate: "2025-02-10T14:00:00Z",
    amountMoney: 1800000,
    billNumber: "HD-HCA-2025-032",
    note: "Nộp hội phí BCH 2025 chuyển khoản",
    memberName: "TS. Nguyễn Anh Tuấn",
  },
  {
    year: 2025,
    loginCode: "BCH02",
    paymentDate: "2025-03-05T09:15:00Z",
    amountMoney: 1800000,
    billNumber: "HD-HCA-2025-045",
    note: "Nộp hội phí BCH 2025 chuyển khoản",
    memberName: "ThS. Lê Thị Phương Thảo",
  },
  {
    year: 2025,
    loginCode: "BCH03",
    paymentDate: "2025-03-12T11:20:00Z",
    amountMoney: 1800000,
    billNumber: "HD-HCA-2025-052",
    note: "Nộp hội phí BCH 2025 trực tiếp văn phòng",
    memberName: "Ông Trần Minh Hoàng",
  },
  {
    year: 2026,
    loginCode: "BCH01",
    paymentDate: "2026-02-18T08:45:00Z",
    amountMoney: 2000000,
    billNumber: "HD-HCA-2026-089",
    note: "Nộp hội phí BCH năm 2026 qua chuyển khoản Vietcombank",
    memberName: "TS. Nguyễn Anh Tuấn",
  },
  {
    year: 2026,
    loginCode: "BCH03",
    paymentDate: "2026-02-25T15:10:00Z",
    amountMoney: 2000000,
    billNumber: "HD-HCA-2026-102",
    note: "Nộp hội phí BCH năm 2026 qua MBBank",
    memberName: "Ông Trần Minh Hoàng",
  },
];

