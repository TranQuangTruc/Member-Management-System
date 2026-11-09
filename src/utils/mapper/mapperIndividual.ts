import { IndividualFormValues, Gender } from "../../types/typesCustomer";
import { formatDateForInput } from "../formatCustomer";

export const mapFormToApiIndividual = (dataFe: IndividualFormValues) => {
  const handleGender = (gender?: Gender | null): string | null => {
    if (gender === "male" || gender === "female") return gender;
    return null;
  };

  const handleTime = (value?: string | null) => {
    return value ? new Date(value).toISOString() : null;
  };
  const isBoard = dataFe.isBoard === "yes";
  return {
    loginCode: dataFe.loginCode?.trim() ?? "",
    fullName: dataFe.fullName?.trim() ?? "",
    phone: dataFe.phone?.trim() ?? "",
    email: dataFe.email?.trim() ?? "",
    position: dataFe.position ?? "",
    isBoard: isBoard ? "yes" : "no",
    gender: handleGender(dataFe.gender),
    birthday: handleTime(dataFe.birthday),
    cardCode: dataFe.cardCode ?? "",
    unit: dataFe.unit || null,
    industry: dataFe.industry || null,
    field: dataFe.field || null,
    boardTitle: isBoard ? (dataFe.boardTitle || null) : null,
    boardTerm: isBoard ? (dataFe.boardTerm || null) : null,
    isActive: Boolean(dataFe.isActive),
  };
};

export const mapApiToFormIndividual = (dataBe: any): IndividualFormValues => {
  const handleGender = (gender: any): Gender => {
    if (gender === 0 || gender === "0" || gender === "male") return "male";
    if (gender === 1 || gender === "1" || gender === "female") return "female";
    return "";
  };

  const handleTime = (value?: string | null): string => {
    return value ? formatDateForInput(value) : "";
  };

  return {
    loginCode: dataBe.loginCode ?? "",
    cardCode: dataBe.cardCode ?? "",
    fullName: dataBe.fullName ?? "",
    position: dataBe.position ?? "",
    birthday: handleTime(dataBe.birthday),
    gender: handleGender(dataBe.gender),
    phone: dataBe.phone ?? "",
    email: dataBe.email ?? "",
    unit: dataBe.unit ?? "",
    industry: dataBe.industry ?? "",
    field: dataBe.field ?? "",
    isBoard: (dataBe.isBoard === true || dataBe.isBoard === "yes") ? "yes" : "no",
    boardTitle: dataBe.boardTitle ?? "",
    boardTerm: dataBe.boardTerm ?? "",
    isActive: Boolean(dataBe.isActive),
  };
};
