import type {
  ContactInfo,
  FormValues,
} from "../pages/CustomersAndPartners/PartnerCreate/PartnerForm";
import type { Errors } from "./validateCommon";
import {
  checkRequired,
  checkLoginCode,
  checkPhone,
  checkEmail,
  validateCommonField,
} from "./validateCommon";

const VALID_CATEGORIES = ["vn", "intl"];

/**
 * Validate regex cho từng trường của Đối tác khi đang nhập liệu (Real-time).
 */
export const validatePartnerField = (
  fieldName: string,
  value: any
): string | undefined => {
  return validateCommonField(fieldName, value);
};

/**
 * Validate toàn bộ form Đối tác khi submit.
 */
export const validatePartner = (
  values: FormValues,
  additionalContacts: ContactInfo[] = []
): Errors => {
  const errors: Errors = {};
  const isIndividual = values.partnerType === "individual";

  if (isIndividual) {
    checkRequired(
      errors,
      "personalInfo.partnerCode",
      values.personalInfo.partnerCode,
      "Vui lòng nhập Mã đối tác"
    );
    checkRequired(
      errors,
      "personalInfo.fullName",
      values.personalInfo.fullName,
      "Vui lòng nhập Họ và tên"
    );

    checkLoginCode(
      errors,
      "personalInfo.partnerCode",
      values.personalInfo.partnerCode,
      "Mã đối tác"
    );
    checkPhone(errors, "personalInfo.phone", values.personalInfo.phone);
  } else {
    checkRequired(
      errors,
      "loginCode",
      values.loginCode,
      "Vui lòng nhập Mã đăng nhập"
    );
    checkRequired(
      errors,
      "companyNameVi",
      values.companyNameVi,
      "Vui lòng nhập Tên doanh nghiệp (Tiếng Việt)"
    );
    checkRequired(
      errors,
      "headquartersAddress",
      values.headquartersAddress,
      "Vui lòng nhập Địa chỉ trụ sở chính"
    );
    checkRequired(
      errors,
      "leaderEmail",
      values.leaderEmail,
      "Vui lòng nhập Email liên hệ trực tiếp"
    );
    checkRequired(
      errors,
      "contactEmail",
      values.contactEmail,
      "Vui lòng nhập Email liên hệ trực tiếp"
    );

    const category = values.category1;
    if (!category || !VALID_CATEGORIES.includes(category)) {
      errors.category1 = "Vui lòng nhập Phân loại";
    }

    checkLoginCode(errors, "loginCode", values.loginCode, "Mã đăng nhập");
    checkPhone(errors, "companyPhone", values.companyPhone);
    checkPhone(errors, "leaderPhone", values.leaderPhone);
    checkEmail(errors, "leaderEmail", values.leaderEmail);
    checkPhone(errors, "contactPhone", values.contactPhone);
    checkEmail(errors, "contactEmail", values.contactEmail);

    additionalContacts.forEach((contact, index) => {
      checkPhone(
        errors,
        `additionalContacts.${index}.phone`,
        contact.phone
      );
      checkEmail(
        errors,
        `additionalContacts.${index}.email`,
        contact.email
      );
    });
  }

  return errors;
};

