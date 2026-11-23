import type {
  Contact,
  EnterpriseFormValues,
  FormMode,
  Gender,
} from "./typesCustomer";

export type ClubMode = FormMode;
export type CustomerKind = "enterprise" | "individual" | "partner";
export type PartnerKind = "" | "company" | "individual";

export interface ClubValues {
  code: string;
  nameVi: string;
  nameEn: string;
  shortName: string;
  address: string;
  taxCode: string;
  phone: string;
  email: string;
  website: string;
  fanpage: string;
  foundedDate: string;
  decision: string;
  industry: string;
  field: string;
  market: string;
  contacts: Contact[];
  isActive: boolean;
}

export interface ClubRecord extends ClubValues {
  id: string;
  memberCount?: number | null;
}

export interface ClubContactDto {
  fullName?: string | null;
  position?: string | null;
  phone?: string | null;
  gender?: number;
  email: string;
  birthday?: string | null;
}

export interface ClubDto {
  code: string;
  nameVi: string;
  nameEn?: string | null;
  shortName?: string | null;
  address?: string | null;
  taxCode?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  fanpage?: string | null;
  foundedDate?: string | null;
  decision?: string | null;
  industry?: string | null;
  field?: string | null;
  market?: string | null;
  memberCount?: number | null;
  contacts?: ClubContactDto[] | null;
  isActive: boolean;
}

export type ClubPayload = Omit<ClubDto, "memberCount">;

export interface BoardValues {
  code: string;
  fullName: string;
  gender: Gender;
  birthday: string;
  phone: string;
  unit: string;
  position: string;
  clubTitle: string;
  terms: string;
}

export interface BoardRecord extends BoardValues {
  id: string;
  clubId: string;
}

export interface ClubCustomerValues extends EnterpriseFormValues {
  fullName: string;
  position: string;
  birthday: string;
  gender: Gender;
  unit: string;
  category: string;
  customerType: string;
  emailRegion: string;
  organisationType: string;
  organisationId: string;
  hasClub: string;
}

export interface ClubCustomer extends ClubCustomerValues {
  id: string;
  clubId: string;
  kind: CustomerKind;
  partnerType: PartnerKind;
}

export interface ClubSnapshot {
  clubs: ClubRecord[];
  boards: BoardRecord[];
  customers: ClubCustomer[];
}
