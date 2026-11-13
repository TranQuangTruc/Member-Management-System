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
