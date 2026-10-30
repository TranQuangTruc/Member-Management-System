import { Contact, EnterpriseFormValues, Gender } from "../types/typesCustomer";
import {
  formatDate,
  formatDateForInput,
  formatMoneyInput,
  unformatMoneyInput,
} from "./formatCustomer";

export const mapFormToApi = (dataFe: EnterpriseFormValues) => {
  const handleGender = (gender: Gender) => {
    if (!gender) return null;
    if (gender === "male") return 0;
    if (gender === "female") return 1;
  };
  return {
    ...dataFe,
    charterCapital: unformatMoneyInput(dataFe.charterCapital),
    revenue2021: unformatMoneyInput(dataFe.revenue2021),
    foundedDate: new Date(dataFe.foundedDate).toISOString(),
    contacts: dataFe.contacts.map((contact) => {
      return {
        ...contact,
        birthday: contact.birthday
          ? new Date(contact.birthday).toISOString()
          : null,
        gender: handleGender(contact.gender),
      };
    }),
    leader: {
      ...dataFe.leader,
      birthday: dataFe.leader.birthday
        ? new Date(dataFe.leader.birthday).toISOString()
        : null,
      gender: handleGender(dataFe.leader.gender),
    },
  };
};

export const mapApiToForm = (dataBe: any): EnterpriseFormValues => {
  const handleGender = (gender: any) => {
    if (!gender) return "";
    if (gender === 0) return "male";
    if (gender === 1) return "female";
  };
  return {
    ...dataBe,
    charterCapital: formatMoneyInput(dataBe.charterCapital),
    revenue2021: formatMoneyInput(dataBe.revenue2021),
    foundedDate: formatDateForInput(dataBe.foundedDate),
    contacts: dataBe.contacts.map((contact: any) => {
      return {
        ...contact,
        birthday: formatDate(contact.birthday),
        gender: handleGender(contact.gender),
      };
    }),
  };
};
