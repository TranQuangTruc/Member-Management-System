export type SponsorHistoryType =
  | "committee"
  | "partner"
  | "enterprise"
  | "individual";
  
export type SponsorHistoryRecord = {
  id: string;
  entityId: string;
  entityType: SponsorHistoryType;
  date: string;
  content: string;
  product: string;
  unit: string;
  quantity: number;
  amount: number;
  recipient: string;
  attachment?: string;
  attachmentUrl?: string;
  unitPrice?: number;
  programCode?: string;
  attachments?: File[];
};

// Các trường ghi của Sponsor theo Swagger; không dùng dữ liệu form/mock làm DTO API.
export type SponsorPayload = {
  id?: number;
  memberCode?: string | null;
  quantity?: number;
  unitPrice?: number;
  sponsorContent?: string | null;
  member?: {
    loginCode?: string | null;
    memberType: string;
  };
};

export interface GetSponsorsParams {
  memberCode: string;
  pageNumber?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export interface SponsorHistoryParams {
  memberCode: string;
  quarter: number;
  year: number;
  signal?: AbortSignal;
}

export type SponsorRecord = Omit<SponsorPayload, "id" | "member"> & { id: number };

export type SponsorCustomer = {
  code: string;
  name: string;
  email: string;
};

// Các trường chưa có trong response được để trống, không lấy từ mock.
export type SponsorDisplayRecord = SponsorRecord & {
  customerName?: string;
  email?: string;
  product?: string;
  unit?: string;
  date?: string;
  recipient?: string;
};

export type SponsorFormValues = {
  memberCode: string;
  quantity: string;
  unitPrice: string;
  sponsorContent: string;
};
