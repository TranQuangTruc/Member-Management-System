import type { ClubDto, ClubPayload, ClubRecord, ClubValues } from "../../types/typesClub";
import { formatDateForInput } from "../formatCustomer";

// Giữ mã backend làm ID và dùng định dạng ngày chung cho form.
export const mapApiToFormClub = (club: ClubDto): ClubRecord => ({
  id: club.code,
  code: club.code,
  nameVi: club.nameVi,
  nameEn: club.nameEn ?? "",
  shortName: club.shortName ?? "",
  address: club.address ?? "",
  taxCode: club.taxCode ?? "",
  phone: club.phone ?? "",
  email: club.email ?? "",
  website: club.website ?? "",
  fanpage: club.fanpage ?? "",
  foundedDate: formatDateForInput(club.foundedDate ?? null),
  decision: club.decision ?? "",
  industry: club.industry ?? "",
  field: club.field ?? "",
  market: club.market ?? "",
  isActive: club.isActive ?? false,
  memberCount: club.memberCount,
  contacts: (club.contacts ?? []).map((contact) => ({
    fullName: contact.fullName ?? "",
    position: contact.position ?? "",
    phone: contact.phone ?? "",
    email: contact.email,
    gender: contact.gender === 0 ? "male" : contact.gender === 1 ? "female" : "",
    birthday: formatDateForInput(contact.birthday ?? null),
  })),
});

// Bỏ liên hệ trống và chỉ gửi các trường thuộc contract Club.
export const mapFormToApiClub = (values: ClubValues): ClubPayload => ({
  ...values,
  code: values.code.trim(),
  nameVi: values.nameVi.trim(),
  foundedDate: values.foundedDate ? new Date(values.foundedDate).toISOString() : null,
  contacts: values.contacts
    .filter((contact) => Object.values(contact).some((value) => value.trim()))
    .map((contact) => ({
      fullName: contact.fullName.trim(),
      position: contact.position.trim(),
      phone: contact.phone.trim(),
      email: contact.email.trim(),
      gender: contact.gender === "male" ? 0 : contact.gender === "female" ? 1 : undefined,
      birthday: contact.birthday ? new Date(contact.birthday).toISOString() : null,
    })),
});
