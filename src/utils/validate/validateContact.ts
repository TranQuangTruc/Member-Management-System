import type { SystemContactInfo } from "../../services/apiContact";
import type { Errors } from "./validateCommon";
import {
  checkRequired,
  checkPhone,
  checkEmail,
  validatePhone,
  validateEmail,
} from "./validateCommon";

const WEBSITE_REGEX = /^(https?:\/\/)?([\w-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/;
const COORDINATES_REGEX = /^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/;

/**
 * Validate tung truong thong tin lien he khi dang nhap lieu (Real-time).
 */
export const validateContactField = (
  fieldName: string,
  value: any,
): string | undefined => {
  if (fieldName === "hotline") {
    return validatePhone(value);
  }

  if (fieldName === "email") {
    return validateEmail(value);
  }

  if (fieldName === "website") {
    if (value?.trim() && !WEBSITE_REGEX.test(value.trim())) {
      return "Website không hợp lệ";
    }
  }

  if (fieldName === "coordinates") {
    if (value?.trim() && !COORDINATES_REGEX.test(value.trim())) {
      return "Tọa độ không hợp lệ (ví dụ: 10.782095, 106.688961)";
    }
  }

  return undefined;
};

/**
 * Validate toan bo form thong tin lien he khi submit.
 */
export const validateContact = (values: SystemContactInfo): Errors => {
  const errors: Errors = {};

  // Kiem tra cac truong bat buoc.
  checkRequired(errors, "hotline", values.hotline, "Vui lòng nhập Tổng đài");
  checkRequired(errors, "website", values.website, "Vui lòng nhập Website");
  checkRequired(errors, "fanpage", values.fanpage, "Vui lòng nhập Fanpage");
  checkRequired(errors, "email", values.email, "Vui lòng nhập Email");
  checkRequired(errors, "address", values.address, "Vui lòng nhập Địa chỉ");

  // Kiem tra dinh dang tong dai.
  if (!errors.hotline) {
    checkPhone(errors, "hotline", values.hotline);
  }

  // Kiem tra dinh dang website.
  if (!errors.website) {
    const error = validateContactField("website", values.website);
    if (error) errors.website = error;
  }

  // Kiem tra dinh dang email.
  if (!errors.email) {
    checkEmail(errors, "email", values.email);
  }

  // Kiem tra dinh dang toa do neu co nhap.
  if (values.coordinates?.trim()) {
    const error = validateContactField("coordinates", values.coordinates);
    if (error) errors.coordinates = error;
  }

  return errors;
};
