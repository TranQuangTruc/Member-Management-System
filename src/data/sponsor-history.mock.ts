import type {
  SponsorHistoryRecord,
  SponsorHistoryType,
} from "../types/typesDonation";

import { memberRecords } from "./committee.mock";
import { getPartners } from "./partners.mock";
import { getCustomersState } from "./customers.mock";

type SponsorEntity = {
  id: string;
  name: string;
  code?: string;
  email?: string;
  organisation?: string;
};

type SponsorTemplate = {
  date: string;
  content: string;
  product: string;
  unit: string;
  quantity: number;
  amount: number;
  recipient: string;
  attachment: string;
};

const sponsorTemplates: SponsorTemplate[] = [
  {
    date: "2021-10-12",
    content: "Ủng hộ ABC...",
    product: "Hiện kim",
    unit: "VNĐ",
    quantity: 1,
    amount: 12500000,
    recipient: "Người dùng 1",
    attachment: "Xem file đính kèm",
  },
  {
    date: "2022-01-14",
    content: "Ủng hộ ABC...",
    product: "Khẩu trang",
    unit: "Hộp",
    quantity: 136,
    amount: 10000000,
    recipient: "Người dùng 2",
    attachment: "Xem file đính kèm",
  },
  {
    date: "2022-06-15",
    content: "Ủng hộ ABC...",
    product: "Hiện kim",
    unit: "VNĐ",
    quantity: 1,
    amount: 50000000,
    recipient: "Người dùng 1",
    attachment: "Xem file đính kèm",
  },
  {
    date: "2023-10-10",
    content: "Ủng hộ ABC...",
    product: "Gạo",
    unit: "Kg",
    quantity: 150,
    amount: 30000000,
    recipient: "Người dùng 2",
    attachment: "Xem file đính kèm",
  },
  {
    date: "2024-02-05",
    content: "Ủng hộ ABC...",
    product: "Hiện kim",
    unit: "VNĐ",
    quantity: 1,
    amount: 15500000,
    recipient: "Người dùng 1",
    attachment: "Xem file đính kèm",
  },
  {
    date: "2025-08-18",
    content: "Ủng hộ ABC...",
    product: "Hiện kim",
    unit: "VNĐ",
    quantity: 1,
    amount: 30000000,
    recipient: "Người dùng 2",
    attachment: "Xem file đính kèm",
  },
];

const committeeTemplates: Record<string, SponsorTemplate[]> = {
  "1": sponsorTemplates,
  "2": [
    {
      date: "2021-09-05",
      content: "Ủng hộ ABC Corporation",
      product: "Bút",
      unit: "Cây",
      quantity: 500,
      amount: 12500000,
      recipient: "Người dùng 3",
      attachment: "Xem file đính kèm",
    },
    {
      date: "2021-09-20",
      content: "Ủng hộ XYZ Company",
      product: "Sách",
      unit: "Bộ",
      quantity: 80,
      amount: 24000000,
      recipient: "Người dùng 4",
      attachment: "Xem file đính kèm",
    },
  ],
};

const getEntities = (type: SponsorHistoryType): SponsorEntity[] => {
  switch (type) {
    case "committee":
      return memberRecords.map((member) => ({
        id: member.loginCode,
        name: member.name,
        code: member.loginCode,
        email: member.email,
        organisation: member.organisation,
      }));

    case "partner":
      return getPartners().map((partner) => ({
        id: partner.loginCode,
        name: partner.name,
        code: partner.loginCode,
      }));

    case "enterprise": {
      const { enterprises } = getCustomersState();

      return enterprises.map((customer) => ({
        id: customer.loginCode,
        name: customer.nameVi,
        code: customer.loginCode,
        email: customer.email,
      }));
    }

    case "individual": {
      const { individuals } = getCustomersState();

      return individuals.map((customer) => ({
        id: customer.loginCode,
        name: customer.fullName,
        code: customer.loginCode,
        email: customer.email,
      }));
    }

    default:
      return [];
  }
};

const createHistory = (
  type: SponsorHistoryType,
  entity: SponsorEntity,
  templates: SponsorTemplate[],
): SponsorHistoryRecord[] => {
  return templates.map((record, index) => ({
    id: `${type}-${entity.id}-sponsor-${index + 1}`,
    entityId: entity.id,
    entityType: type,
    date: record.date,
    content: record.content,
    product: record.product,
    unit: record.unit,
    quantity: record.quantity,
    amount: record.amount,
    recipient: record.recipient,
    attachment: record.attachment,
  }));
};

const createGeneratedHistory = (
  type: SponsorHistoryType,
  entity: SponsorEntity,
): SponsorHistoryRecord[] => {
  return createHistory(type, entity, sponsorTemplates);
};

const getSeedSponsorHistory = (
  type: SponsorHistoryType,
  id?: string,
): SponsorHistoryRecord[] => {
  if (!id) return [];

  const entity = getEntities(type).find(
    (item) => item.id === id || item.code === id,
  ) || {
    id,
    name: `Khách hàng ${id}`,
    code: id,
  };

  // Giu nguyen du lieu mau da co cua ban chap hanh.
  if (type === "committee" && committeeTemplates[id]) {
    return createHistory(type, entity, committeeTemplates[id]);
  }

  // Cac doi tuong khac dung chung mau lich su tai tro.
  return createGeneratedHistory(type, entity);
};

type SponsorChanges = {
  added: SponsorHistoryRecord[];
  removedIds: ReadonlySet<string>;
};

const changes: SponsorChanges = { added: [], removedIds: new Set() };
const listeners = new Set<() => void>();

export const getSponsorSnapshot = (): SponsorChanges => changes;

export const subscribeSponsors = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getSponsorHistory = (
  type: SponsorHistoryType,
  id?: string,
  snapshot: SponsorChanges = changes,
): SponsorHistoryRecord[] => {
  if (!id) return [];
  return [
    ...snapshot.added.filter(
      (record) => record.entityType === type && record.entityId === id,
    ),
    ...getSeedSponsorHistory(type, id),
  ].filter((record) => !snapshot.removedIds.has(record.id));
};
