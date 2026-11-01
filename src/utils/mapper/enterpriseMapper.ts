import { EnterpriseFormValues, Gender } from "../../types/typesCustomer";
import {
  formatDateForInput,
  formatMoneyInput,
  unformatMoneyInput,
} from "../formatCustomer";

export const mapFormToApi = (dataFe: EnterpriseFormValues) => {
  const handleGender = (gender: Gender): number | null => {
    if (!gender) return null;
    if (gender === "male") return 0;
    if (gender === "female") return 1;
    return null;
  };
  const hanldeTime = (value: string) => {
    return value ? new Date(value).toISOString() : null;
  };
  return {
    ...dataFe,
    charterCapital: dataFe.charterCapital
      ? unformatMoneyInput(dataFe.charterCapital)
      : null,
    revenue2021: dataFe.revenue2021
      ? unformatMoneyInput(dataFe.revenue2021)
      : null,
    foundedDate: hanldeTime(dataFe.foundedDate),
    contacts: dataFe.contacts.map((contact) => {
      return {
        ...contact,
        birthday: hanldeTime(contact.birthday),
        gender: handleGender(contact.gender),
      };
    }),
    leader: {
      ...dataFe.leader,
      birthday: hanldeTime(dataFe.leader.birthday),
      gender: handleGender(dataFe.leader.gender),
    },
  };
};

export const mapApiToForm = (dataBe: any): EnterpriseFormValues => {
  const handleGender = (gender: any): string => {
    if (gender === null) return "";
    if (gender === 0) return "male";
    if (gender === 1) return "female";
    return "";
  };
  const hanldeTime = (value: string | null): string => {
    return value !== null ? formatDateForInput(value) : "";
  };
  return {
    ...dataBe,
    charterCapital:
      dataBe.charterCapital !== null
        ? formatMoneyInput(dataBe.charterCapital)
        : "",
    revenue2021:
      dataBe.revenue2021 !== null ? formatMoneyInput(dataBe.revenue2021) : "",
    foundedDate: hanldeTime(dataBe.foundedDate),
    contacts: (dataBe.contacts ?? [])
      .filter((contact: any) => contact !== null)
      .map((contact: any) => {
        return {
          ...contact,
          birthday: hanldeTime(contact.birthday),
          gender: handleGender(contact.gender),
        };
      }),
    leader: dataBe.leader
      ? {
          ...dataBe.leader,
          birthday: hanldeTime(dataBe.leader.birthday),
          gender: handleGender(dataBe.leader.gender),
        }
      : {
          fullName: "",
          position: "",
          phone: "",
          gender: "",
          email: "",
          birthday: "",
        },
  };
};
