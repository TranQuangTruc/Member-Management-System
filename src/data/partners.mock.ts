
import type {
  Partner,
  PartnerFormValues,
} from "../types/typesPartner";

const seedPartners: Partner[] = [
  {
    id: "1",
    partnerCode: "DT11",
    cardCode: "CARD001",
    name: "Trần Văn A",
    partnerType: "individual",
    category: "",
    isActive: true,
  },
  {
    id: "2",
    partnerCode: "DT71",
    cardCode: "CARD002",
    name: "Công ty TNHH NH Nam San",
    partnerType: "company",
    category: "vn",
    isActive: true,
  },
  {
    id: "3",
    partnerCode: "DT19",
    cardCode: "CARD003",
    name: "Công ty CP A",
    partnerType: "company",
    category: "intl",
    isActive: false,
  },
  {
    id: "4",
    partnerCode: "DT73",
    cardCode: "CARD004",
    name: "Lê Thanh Dũng",
    partnerType: "individual",
    category: "",
    isActive: true,
  },
  {
    id: "5",
    partnerCode: "DT50",
    cardCode: "CARD005",
    name: "Phạm Chi Hiếu",
    partnerType: "individual",
    category: "",
    isActive: false,
  },
  {
    id: "6",
    partnerCode: "DT73",
    cardCode: "CARD006",
    name: "Công ty Đào Phước",
    partnerType: "company",
    category: "intl",
    isActive: true,
  },
  
];

const STORAGE_KEY = "partners-mock-v1";

const clone = <T,>(value: T): T =>
  JSON.parse(JSON.stringify(value)) as T;

const loadPartners = (): Partner[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw) {
      const parsed: unknown = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        return parsed as Partner[];
      }
    }
  } catch {
    // Nếu localStorage lỗi thì dùng dữ liệu mẫu.
  }

  return clone(seedPartners);
};

let partners: Partner[] = loadPartners();

const listeners = new Set<() => void>();

const notify = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(partners));
  } catch {
    // Vẫn cập nhật dữ liệu trong bộ nhớ nếu không lưu được.
  }

  listeners.forEach((listener) => listener());
};

export const subscribePartners = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getPartners = (): Partner[] => partners;

export const addPartner = (values: PartnerFormValues): string => {
  const id = `PT${Date.now()}`;

  const newPartner: Partner = {
    ...values,
    id,
  };

  partners = [...partners, newPartner];
  notify();

  return id;
};

export const resetPartners = () => {
  partners = clone(seedPartners);
  notify();
};

export const deletePartner = (id: string): void => {
  partners = partners.filter((partner) => partner.id !== id);
  notify();
};

export const updatePartnerStatus = (
  id: string,
  isActive: boolean,
): void => {
  partners = partners.map((partner) =>
    partner.id === id
      ? { ...partner, isActive }
      : partner,
  );

  notify();
};

export const updatePartner = (
  id: string,
  values: Partial<Omit<Partner, "id">>,
): void => {
  partners = partners.map((partner) =>
    partner.id === id
      ? { ...partner, ...values }
      : partner,
  );

  notify();
};
