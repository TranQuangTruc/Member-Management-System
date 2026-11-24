import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../components/Button/Button";
import Input from "../../../components/Input/Input";
import Radio from "../../../components/Radio/Radio";
import Select from "../../../components/Select/Select";
import Component1 from "../../../assets/icons/Component1.svg";

import type { FormMode } from "../../../types/typesCustomer";
import type {
  Partner,
  PartnerCategory,
  PartnerType,
} from "../../../types/typesPartner";
import { formatPhoneInput } from "../../../utils/formatCustomer";
import { validateCommonField } from "../../../utils/validate/validateCommon";
import { validatePartner } from "../../../utils/validate/validatePartner";
import { createFormKeyDown } from "../../../utils/handleFormEnter";
import { usePermission } from "../../../hooks/usePermission";

import styles from "./PartnerForm.module.css";
import formStyles from "../CustomerForm.module.css";

export type PersonalInfoValues = {
  loginCode: string;
  cardCode: string;
  fullName: string;
  position: string;
  gender: string;
  phone: string;
  emailRegion: string;
  organization: string;
};

export type IndustryInfoValues = {
  industry: string | string[];
  field: string | string[];
};

export type FormValues = {
  partnerType: string;
  loginCode: string;
  cardCode: string;
  companyNameVi: string;
  companyNameEn: string;
  companyNameShort: string;
  category1: string;
  headquartersAddress: string;
  branchAddress: string;
  taxCode: string;
  companyPhone: string;
  website: string;
  leaderName: string;
  leaderPosition: string;
  leaderPhone: string;
  leaderGender: string;
  leaderEmail: string;
  contactName: string;
  contactPosition: string;
  contactPhone: string;
  contactGender: string;
  contactEmail: string;
  personalInfo: PersonalInfoValues;
  industryInfo: IndustryInfoValues;
  isActive?: boolean;
};

export type ContactInfo = {
  name: string;
  position: string;
  phone: string;
  gender: string;
  email: string;
};

export const createEmptyContact = (): ContactInfo => {
  // Tạo đối tượng thông tin người liên hệ mặc định rỗng.
  return {
    name: "",
    position: "",
    phone: "",
    gender: "",
    email: "",
  };
};

export const createEmptyValues = (): FormValues => {
  // Tạo giá trị form đối tác mặc định rỗng.
  return {
    partnerType: "company",
    loginCode: "",
    cardCode: "",
    companyNameVi: "",
    companyNameEn: "",
    companyNameShort: "",
    category1: "",
    headquartersAddress: "",
    branchAddress: "",
    taxCode: "",
    companyPhone: "",
    website: "",
    leaderName: "",
    leaderPosition: "",
    leaderPhone: "",
    leaderGender: "",
    leaderEmail: "",
    contactName: "",
    contactPosition: "",
    contactPhone: "",
    contactGender: "",
    contactEmail: "",
    personalInfo: {
      loginCode: "",
      cardCode: "",
      fullName: "",
      position: "",
      gender: "",
      phone: "",
      emailRegion: "",
      organization: "",
    },
    industryInfo: {
      industry: "",
      field: "",
    },
    isActive: true,
  };
};

export const formatGenderForForm = (g?: unknown): string => {
  // Định dạng giá trị giới tính sang dạng chuỗi form.
  if (g === true || g === 0 || String(g) === "0" || g === "male") return "male";
  if (g === false || g === 1 || String(g) === "1" || g === "female") return "female";
  return "";
};

export const mapPartnerToForm = (partner: Partner): FormValues => {
  // Chuyển đổi dữ liệu đối tác sang FormValues cho form.
  const values = createEmptyValues();

  values.partnerType = partner.partnerType;
  values.loginCode = partner.loginCode;
  values.cardCode = partner.cardCode || "";
  values.companyNameVi = partner.name;
  values.category1 = partner.category;

  // Chi tiết đối tác Doanh nghiệp
  values.companyNameEn = partner.nameEn || "";
  values.companyNameShort = partner.shortName || "";
  values.headquartersAddress = partner.headOffice || "";
  values.branchAddress = partner.transactionOffice || "";
  values.taxCode = partner.taxCode || "";
  values.companyPhone = partner.phone || "";
  values.website = partner.website || "";
  values.leaderName = partner.leaderName || "";
  values.leaderPosition = partner.leaderPosition || "";
  values.leaderPhone = partner.leaderPhone || "";
  values.leaderGender = formatGenderForForm(partner.leaderGender);
  values.leaderEmail = partner.leaderEmail || "";

  // Người phụ trách liên hệ đầu tiên
  const firstContact = partner.contacts?.[0];
  if (firstContact) {
    values.contactName = firstContact.fullName || "";
    values.contactPosition = firstContact.position || "";
    values.contactPhone = firstContact.phone || "";
    values.contactGender = formatGenderForForm(firstContact.gender);
    values.contactEmail = firstContact.email || "";
  }

  // Chi tiết đối tác Cá nhân
  values.personalInfo = {
    loginCode: partner.loginCode,
    cardCode: partner.cardCode || "",
    fullName: partner.name,
    position: partner.position || "",
    gender: formatGenderForForm(partner.gender),
    phone: partner.phone || "",
    emailRegion: partner.email || partner.category || "",
    organization: partner.unit || "",
  };

  values.industryInfo = {
    industry: partner.industry || "",
    field: partner.field || "",
  };

  values.isActive = partner.isActive;

  return values;
};

export const extractAdditionalContacts = (partner: Partner): ContactInfo[] => {
  // Tách danh sách người phụ trách bổ sung từ dữ liệu đối tác.
  if (!partner.contacts || partner.contacts.length <= 1) return [];
  return partner.contacts.slice(1).map((c) => ({
    name: c.fullName || "",
    position: c.position || "",
    phone: c.phone || "",
    gender: formatGenderForForm(c.gender),
    email: c.email || "",
  }));
};

export const buildPartnerPayload = (
  values: FormValues,
  additionalContacts: ContactInfo[] = [],
  existingPartner?: Partner | null,
): Partner => {
  // Chuyển đổi dữ liệu form và danh sách liên hệ sang model Partner đầy đủ.
  const isIndividual = values.partnerType === "individual";
  const code = isIndividual
    ? values.personalInfo.loginCode
    : values.loginCode;
  const name = isIndividual
    ? values.personalInfo.fullName
    : values.companyNameVi;
  const category = isIndividual
    ? values.personalInfo.emailRegion
    : values.category1;
  const cardCode = isIndividual
    ? values.personalInfo.cardCode
    : values.cardCode;

  const contactsList = [
    ...(values.contactName || values.contactEmail
      ? [
          {
            fullName: values.contactName,
            position: values.contactPosition,
            phone: values.contactPhone,
            gender: values.contactGender,
            email: values.contactEmail,
          },
        ]
      : []),
    ...additionalContacts.map((c) => ({
      fullName: c.name,
      position: c.position,
      phone: c.phone,
      gender: c.gender,
      email: c.email,
    })),
  ];

  return {
    loginCode: code.trim(),
    cardCode: cardCode.trim(),
    name: name.trim(),
    partnerType: (isIndividual ? "individual" : "company") as PartnerType,
    category: ((category as PartnerCategory) || "vn"),
    isActive: values.isActive ?? existingPartner?.isActive ?? true,
    // Chi tiết doanh nghiệp
    nameEn: values.companyNameEn,
    shortName: values.companyNameShort,
    headOffice: values.headquartersAddress,
    transactionOffice: values.branchAddress,
    taxCode: values.taxCode,
    phone: isIndividual ? values.personalInfo.phone : values.companyPhone,
    website: values.website,
    leaderName: values.leaderName,
    leaderPosition: values.leaderPosition,
    leaderPhone: values.leaderPhone,
    leaderGender: values.leaderGender,
    leaderEmail: values.leaderEmail,
    contacts: contactsList,
    // Chi tiết cá nhân
    position: values.personalInfo.position,
    gender: values.personalInfo.gender,
    email: isIndividual ? values.personalInfo.emailRegion : values.leaderEmail,
    unit: values.personalInfo.organization,
    industry: Array.isArray(values.industryInfo.industry)
      ? values.industryInfo.industry.join(", ")
      : values.industryInfo.industry,
    field: Array.isArray(values.industryInfo.field)
      ? values.industryInfo.field.join(", ")
      : values.industryInfo.field,
  };
};

const TITLES: Record<FormMode, string> = {
  create: "Thêm đối tác",
  view: "Chi tiết đối tác",
  edit: "Chỉnh sửa đối tác",
};

const partnerTypeOptions = [
  { label: "Đối tác doanh nghiệp", value: "company" },
  { label: "Đối tác cá nhân", value: "individual" },
];

const regionOptions = [
  { label: "Việt Nam", value: "vn" },
  { label: "Quốc tế", value: "intl" },
];

const genderOptions = [
  { label: "Nam", value: "male" },
  { label: "Nữ", value: "female" },
];

const industryOptions = [
  { label: "Công nghệ thông tin", value: "it" },
  { label: "Tài chính - Ngân hàng", value: "finance" },
  { label: "Lĩnh vực thể thao", value: "sport" },
  { label: "Y tế - Sức khỏe", value: "health" },
  { label: "Giáo dục", value: "education" },
];

const fieldOptions = [
  { label: "Golf", value: "golf" },
  { label: "Tennis", value: "tennis" },
  { label: "Cầu lông", value: "badminton" },
  { label: "Bơi lội", value: "swimming" },
  { label: "Gym - Fitness", value: "gym" },
];

export type PartnerFormProps = {
  mode: FormMode;
  initialValues?: FormValues;
  initialContacts?: ContactInfo[];
  onSubmit?: (
    values: FormValues,
    additionalContacts: ContactInfo[],
  ) => Promise<void>;
};

const PartnerForm = ({
  mode,
  initialValues,
  initialContacts,
  onSubmit,
}: PartnerFormProps) => {
  // Form đối tác tự quản lý state và nút bấm theo mode, bảo lưu 100% UI hiện tại.
  const navigate = useNavigate();
  const { hasPermission } = usePermission();
  const readOnly = mode === "view";

  const [values, setValues] = useState<FormValues>(
    () => initialValues ?? createEmptyValues(),
  );
  const [additionalContacts, setAdditionalContacts] = useState<ContactInfo[]>(
    () => initialContacts ?? [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);

  const clearError = (field: string) => {
    // Xóa lỗi của một trường trong danh sách lỗi.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateField = (field: string, value: string) => {
    // Kiểm tra tính hợp lệ của trường và cập nhật danh sách lỗi.
    const error = validateCommonField(field, value);
    if (error) {
      setErrors((prev) => ({ ...prev, [field]: error }));
    } else {
      clearError(field);
    }
  };

  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    // Cập nhật giá trị một trường của form và validate lại trường đó.
    const normalizedValue =
      (key === "companyPhone" ||
        key === "leaderPhone" ||
        key === "contactPhone") &&
      typeof value === "string"
        ? (formatPhoneInput(value) as FormValues[K])
        : value;

    setValues((prev) => ({ ...prev, [key]: normalizedValue }));

    if (key === "partnerType") {
      setErrors({});
    }

    if (typeof normalizedValue === "string") {
      validateField(key, normalizedValue);
    }
  };

  const handlePersonalInfoChange = (
    field: keyof PersonalInfoValues,
    value: string,
  ) => {
    // Cập nhật thông tin cá nhân của đối tác.
    const normalizedValue =
      field === "phone" ? formatPhoneInput(value) : value;

    setValues((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: normalizedValue },
    }));

    const key = `personalInfo.${field}`;
    validateField(key, normalizedValue);
  };

  const handleIndustryInfoChange = (
    field: keyof IndustryInfoValues,
    value: string | string[],
  ) => {
    // Cập nhật thông tin ngành và lĩnh vực của đối tác.
    setValues((prev) => ({
      ...prev,
      industryInfo: { ...prev.industryInfo, [field]: value },
    }));
  };

  const handleAddContact = () => {
    // Thêm người phụ trách liên hệ mới vào danh sách bổ sung.
    setAdditionalContacts((prev) => [...prev, createEmptyContact()]);
  };

  const handleAdditionalContactChange = (
    index: number,
    field: keyof ContactInfo,
    value: string,
  ) => {
    // Cập nhật thông tin người phụ trách bổ sung theo chỉ số.
    const normalizedValue = field === "phone" ? formatPhoneInput(value) : value;

    setAdditionalContacts((prev) =>
      prev.map((contact, i) =>
        i === index ? { ...contact, [field]: normalizedValue } : contact,
      ),
    );

    const key = `additionalContacts.${index}.${field}`;
    validateField(key, normalizedValue);
  };

  const handleSubmit = async () => {
    // Validate toàn bộ form và gọi hàm onSubmit từ trang cha.
    const nextErrors = validatePartner(values, additionalContacts);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    if (onSubmit) {
      setLoading(true);
      try {
        await onSubmit(values, additionalContacts);
      } finally {
        setLoading(false);
      }
    }
  };

  const displayValue = (value?: string) => {
    // Hiển thị giá trị chuỗi an toàn không null.
    return value ?? "";
  };

  const displayPlaceholder = (placeholder: string) => {
    // Ẩn placeholder khi ở chế độ xem chi tiết.
    return readOnly ? undefined : placeholder;
  };

  const renderError = (field: string) => {
    // Hiển thị thông báo lỗi validation nếu có.
    return !readOnly && errors[field] ? (
      <span className={styles.fieldError} role="alert">
        {errors[field]}
      </span>
    ) : null;
  };

  const isIndividual = values.partnerType === "individual";
  const loginCodeForEdit = isIndividual
    ? values.personalInfo.loginCode
    : values.loginCode;

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>{TITLES[mode]}</h1>

        <form
          className={formStyles.mobileLabelTop}
          noValidate
          onKeyDown={createFormKeyDown({
            validateField: (name) => {
              if (errors[name]) return false;
              const allErrors = validatePartner(values, additionalContacts);
              if (allErrors[name]) {
                setErrors((prev) => ({ ...prev, [name]: allErrors[name] }));
                return false;
              }
              return true;
            },
          })}
        >
          <div
            className={`${styles.formGrid} ${
              readOnly ? styles.detailReadOnly : ""
            }`}
          >
            {/* CỘT TRÁI */}
            <div className={styles.leftColumn}>
              {/* Loại đối tác */}
              <section className={styles.sectionGroup}>
                <h2 className={styles.sectionTitle}>Loại đối tác</h2>
                <div
                  style={{
                    pointerEvents: readOnly ? "none" : "auto",
                  }}
                >
                  <section className={styles.typeSection}>
                    <Radio
                      label="Phân loại"
                      required
                      name="partnerType"
                      options={partnerTypeOptions}
                      value={values.partnerType}
                      onChange={(value) => updateValue("partnerType", value)}
                      readOnly={readOnly}
                    />
                  </section>
                </div>
              </section>

              {isIndividual ? (
                /* 1. Thông tin cá nhân */
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>1. Thông tin cá nhân</h2>
                  <div className={styles.sectionCard}>
                    <Input
                      name="loginCode"
                      label="Mã đối tác"
                      value={values.personalInfo.loginCode}
                      onChange={(val) =>
                        handlePersonalInfoChange("loginCode", val)
                      }
                      placeholder={
                        readOnly ? undefined : "Nhập mã đối tác"
                      }
                      required
                      readOnly={readOnly}
                      error={
                        readOnly
                          ? undefined
                          : errors["personalInfo.loginCode"]
                      }
                    />
                    <Input
                      name="cardCode"
                      label="Mã thẻ"
                      value={values.personalInfo.cardCode}
                      onChange={(val) =>
                        handlePersonalInfoChange("cardCode", val)
                      }
                      placeholder={readOnly ? undefined : "Nhập mã thẻ"}
                      readOnly={readOnly}
                    />
                    <Input
                      name="fullName"
                      label="Họ và tên"
                      value={values.personalInfo.fullName}
                      onChange={(val) =>
                        handlePersonalInfoChange("fullName", val)
                      }
                      placeholder={readOnly ? undefined : "Nhập họ và tên"}
                      required
                      readOnly={readOnly}
                      error={
                        readOnly
                          ? undefined
                          : errors["personalInfo.fullName"]
                      }
                    />
                    <Input
                      name="position"
                      label="Chức vụ"
                      value={values.personalInfo.position}
                      onChange={(val) =>
                        handlePersonalInfoChange("position", val)
                      }
                      placeholder={readOnly ? undefined : "Nhập chức vụ"}
                      readOnly={readOnly}
                    />
                    <div
                      className={styles.fieldRow}
                      style={{
                        pointerEvents: readOnly ? "none" : "auto",
                      }}
                    >
                      <Radio
                        label="Giới tính"
                        required
                        name="gender"
                        options={genderOptions}
                        value={values.personalInfo.gender}
                        onChange={(val) =>
                          handlePersonalInfoChange("gender", val)
                        }
                        readOnly={readOnly}
                        error={
                          readOnly
                            ? undefined
                            : errors["personalInfo.gender"]
                        }
                      />
                    </div>
                    <Input
                      type="tel"
                      name="phone"
                      label="Số điện thoại"
                      value={values.personalInfo.phone}
                      onChange={(val) =>
                        handlePersonalInfoChange(
                          "phone",
                          formatPhoneInput(val),
                        )
                      }
                      placeholder={
                        readOnly ? undefined : "Nhập số điện thoại"
                      }
                      readOnly={readOnly}
                      error={
                        readOnly ? undefined : errors["personalInfo.phone"]
                      }
                    />
                    <div
                      className={styles.fieldRow}
                      style={{
                        pointerEvents: readOnly ? "none" : "auto",
                      }}
                    >
                      <Radio
                        label="Phân loại"
                        name="emailRegion"
                        options={regionOptions}
                        value={values.personalInfo.emailRegion}
                        onChange={(val) =>
                          handlePersonalInfoChange("emailRegion", val)
                        }
                        readOnly={readOnly}
                      />
                    </div>
                    <Input
                      name="organization"
                      label="Đơn vị công tác"
                      value={values.personalInfo.organization}
                      onChange={(val) =>
                        handlePersonalInfoChange("organization", val)
                      }
                      placeholder={
                        readOnly ? undefined : "Nhập đơn vị công tác"
                      }
                      readOnly={readOnly}
                    />
                  </div>
                </section>
              ) : (
                /* 1. Thông tin doanh nghiệp */
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>
                    1. Thông tin doanh nghiệp
                  </h2>
                  <div className={styles.sectionCard}>
                    <Input
                      name="loginCode"
                      label="Mã đăng nhập"
                      value={displayValue(values.loginCode)}
                      onChange={(value) => updateValue("loginCode", value)}
                      placeholder={displayPlaceholder("Nhập mã đăng nhập")}
                      required
                      readOnly={readOnly}
                      error={readOnly ? undefined : errors.loginCode}
                    />
                    <Input
                      name="cardCode"
                      label="Mã thẻ"
                      value={displayValue(values.cardCode)}
                      onChange={(value) => updateValue("cardCode", value)}
                      placeholder={displayPlaceholder("Nhập mã thẻ")}
                      readOnly={readOnly}
                    />
                    <Input
                      name="companyNameVi"
                      label="Tên doanh nghiệp (Tiếng Việt)"
                      value={displayValue(values.companyNameVi)}
                      onChange={(value) => updateValue("companyNameVi", value)}
                      placeholder={displayPlaceholder("Nhập tên doanh nghiệp")}
                      required
                      readOnly={readOnly}
                      error={readOnly ? undefined : errors.companyNameVi}
                    />
                    <Input
                      name="companyNameEn"
                      label="Tên doanh nghiệp (Tiếng Anh)"
                      value={displayValue(values.companyNameEn)}
                      onChange={(value) => updateValue("companyNameEn", value)}
                      placeholder={displayPlaceholder("Nhập tên doanh nghiệp")}
                      readOnly={readOnly}
                    />
                    <Input
                      name="companyNameShort"
                      label="Tên doanh nghiệp (Tên viết tắt)"
                      value={displayValue(values.companyNameShort)}
                      onChange={(value) =>
                        updateValue("companyNameShort", value)
                      }
                      placeholder={displayPlaceholder("Nhập tên doanh nghiệp")}
                      readOnly={readOnly}
                    />
                    <div
                      className={styles.radioErrorWrapper}
                      style={{
                        pointerEvents: readOnly ? "none" : "auto",
                      }}
                    >
                      <Radio
                        label="Phân loại"
                        required
                        name="category1"
                        options={regionOptions}
                        value={values.category1}
                        onChange={(value) => updateValue("category1", value)}
                        readOnly={readOnly}
                      />
                      {renderError("category1")}
                    </div>
                    <Input
                      name="headquartersAddress"
                      label="Địa chỉ trụ sở chính"
                      value={displayValue(values.headquartersAddress)}
                      onChange={(value) =>
                        updateValue("headquartersAddress", value)
                      }
                      placeholder={displayPlaceholder(
                        "Nhập địa chỉ trụ sở chính",
                      )}
                      required
                      readOnly={readOnly}
                      error={readOnly ? undefined : errors.headquartersAddress}
                    />
                    <Input
                      name="branchAddress"
                      label="Địa chỉ văn phòng giao dịch"
                      value={displayValue(values.branchAddress)}
                      onChange={(value) => updateValue("branchAddress", value)}
                      placeholder={displayPlaceholder(
                        "Nhập địa chỉ văn phòng giao dịch",
                      )}
                      readOnly={readOnly}
                    />
                    <Input
                      name="taxCode"
                      label="Mã số thuế"
                      value={displayValue(values.taxCode)}
                      onChange={(value) => updateValue("taxCode", value)}
                      placeholder={displayPlaceholder("Nhập mã số thuế")}
                      readOnly={readOnly}
                    />
                    <Input
                      type="tel"
                      name="companyPhone"
                      label="Số điện thoại"
                      value={displayValue(values.companyPhone)}
                      onChange={(value) =>
                        updateValue("companyPhone", formatPhoneInput(value))
                      }
                      placeholder={displayPlaceholder("Nhập số điện thoại")}
                      readOnly={readOnly}
                      error={readOnly ? undefined : errors.companyPhone}
                    />
                    <Input
                      name="website"
                      label="Website"
                      value={displayValue(values.website)}
                      onChange={(value) => updateValue("website", value)}
                      placeholder={displayPlaceholder("Nhập website")}
                      readOnly={readOnly}
                    />
                  </div>
                </section>
              )}
            </div>

            {/* CỘT PHẢI */}
            <div className={styles.rightColumn}>
              {isIndividual ? (
                /* 2. Ngành - Lĩnh vực */
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>2. Ngành - Lĩnh vực</h2>
                  <div
                    className={`${styles.sectionCard} ${
                      readOnly ? styles.industryReadOnly : ""
                    }`}
                  >
                    <div>
                      <Select
                        label="Ngành"
                        value={values.industryInfo.industry}
                        onChange={(value) => {
                          if (!readOnly)
                            handleIndustryInfoChange("industry", value);
                        }}
                        placeholder="Chọn ngành"
                        options={industryOptions}
                        readOnly={readOnly}
                      />
                    </div>
                    <div>
                      <Select
                        label="Lĩnh vực"
                        value={values.industryInfo.field}
                        onChange={(value) => {
                          if (!readOnly)
                            handleIndustryInfoChange("field", value);
                        }}
                        placeholder="Chọn lĩnh vực"
                        options={fieldOptions}
                        readOnly={readOnly}
                      />
                    </div>
                  </div>
                </section>
              ) : (
                /* Doanh nghiệp: Lãnh đạo & Phụ trách kết nối */
                <>
                  <section className={styles.sectionGroup}>
                    <h2 className={styles.sectionTitle}>3. Lãnh đạo đơn vị</h2>
                    <div
                      className={`${styles.sectionCard} ${styles.leaderCard}`}
                    >
                      <Input
                        name="leaderName"
                        label="Họ và tên"
                        value={displayValue(values.leaderName)}
                        onChange={(value) => updateValue("leaderName", value)}
                        placeholder={displayPlaceholder("Nhập họ và tên")}
                        readOnly={readOnly}
                      />
                      <Input
                        name="leaderPosition"
                        label="Chức vụ"
                        value={displayValue(values.leaderPosition)}
                        onChange={(value) =>
                          updateValue("leaderPosition", value)
                        }
                        placeholder={displayPlaceholder("Nhập chức vụ")}
                        readOnly={readOnly}
                      />
                      <Input
                        type="tel"
                        name="leaderPhone"
                        label="Số điện thoại"
                        value={displayValue(values.leaderPhone)}
                        onChange={(value) =>
                          updateValue("leaderPhone", formatPhoneInput(value))
                        }
                        placeholder={displayPlaceholder("Nhập số điện thoại")}
                        readOnly={readOnly}
                        error={readOnly ? undefined : errors.leaderPhone}
                      />
                      <div
                        className={styles.fieldRow}
                        style={{
                          pointerEvents: readOnly ? "none" : "auto",
                        }}
                      >
                        <Radio
                          label="Giới tính"
                          name="leaderGender"
                          options={genderOptions}
                          value={values.leaderGender}
                          onChange={(value) =>
                            updateValue("leaderGender", value)
                          }
                          readOnly={readOnly}
                          error={readOnly ? undefined : errors.leaderGender}
                        />
                      </div>
                      <Input
                        name="leaderEmail"
                        label="Email liên hệ trực tiếp"
                        value={displayValue(values.leaderEmail)}
                        onChange={(value) => updateValue("leaderEmail", value)}
                        placeholder={displayPlaceholder("Nhập địa chỉ email")}
                        required
                        readOnly={readOnly}
                        error={readOnly ? undefined : errors.leaderEmail}
                      />
                    </div>
                  </section>

                  <section className={styles.sectionGroup}>
                    <h2 className={styles.sectionTitle}>4. Phụ trách kết nối</h2>
                    <div
                      className={`${styles.sectionCard} ${styles.connectionCard}`}
                    >
                      <Input
                        name="contactName"
                        label="Họ và tên"
                        value={displayValue(values.contactName)}
                        onChange={(value) => updateValue("contactName", value)}
                        placeholder={displayPlaceholder("Nhập họ và tên")}
                        readOnly={readOnly}
                      />
                      <Input
                        name="contactPosition"
                        label="Chức vụ"
                        value={displayValue(values.contactPosition)}
                        onChange={(value) =>
                          updateValue("contactPosition", value)
                        }
                        placeholder={displayPlaceholder("Nhập chức vụ")}
                        readOnly={readOnly}
                      />
                      <Input
                        type="tel"
                        name="contactPhone"
                        label="Số điện thoại"
                        value={displayValue(values.contactPhone)}
                        onChange={(value) =>
                          updateValue("contactPhone", formatPhoneInput(value))
                        }
                        placeholder={displayPlaceholder("Nhập số điện thoại")}
                        readOnly={readOnly}
                        error={readOnly ? undefined : errors.contactPhone}
                      />
                      <div
                        className={styles.fieldRow}
                        style={{
                          pointerEvents: readOnly ? "none" : "auto",
                        }}
                      >
                        <Radio
                          label="Giới tính"
                          required
                          name="contactGender"
                          options={genderOptions}
                          value={values.contactGender}
                          onChange={(value) =>
                            updateValue("contactGender", value)
                          }
                          readOnly={readOnly}
                          error={readOnly ? undefined : errors.contactGender}
                        />
                      </div>
                      <Input
                        name="contactEmail"
                        label="Email liên hệ trực tiếp"
                        value={displayValue(values.contactEmail)}
                        onChange={(value) => updateValue("contactEmail", value)}
                        placeholder={displayPlaceholder("Nhập địa chỉ email")}
                        required
                        readOnly={readOnly}
                        error={readOnly ? undefined : errors.contactEmail}
                      />

                      {/* Danh sách người phụ trách bổ sung */}
                      {additionalContacts.map((contact, index) => (
                        <div key={index} className={styles.additionalContact}>
                          <h3 className={styles.sectionTitle}>
                            Người phụ trách {index + 2}
                          </h3>
                          <Input
                            name={`additionalContactName-${index}`}
                            label="Họ và tên"
                            value={displayValue(contact.name)}
                            onChange={(value) =>
                              handleAdditionalContactChange(
                                index,
                                "name",
                                value,
                              )
                            }
                            placeholder={displayPlaceholder("Nhập họ và tên")}
                            readOnly={readOnly}
                          />
                          <Input
                            name={`additionalContactPosition-${index}`}
                            label="Chức vụ"
                            value={displayValue(contact.position)}
                            onChange={(value) =>
                              handleAdditionalContactChange(
                                index,
                                "position",
                                value,
                              )
                            }
                            placeholder={displayPlaceholder("Nhập chức vụ")}
                            readOnly={readOnly}
                          />
                          <Input
                            type="tel"
                            name={`additionalContactPhone-${index}`}
                            label="Số điện thoại"
                            value={displayValue(contact.phone)}
                            onChange={(value) =>
                              handleAdditionalContactChange(
                                index,
                                "phone",
                                formatPhoneInput(value),
                              )
                            }
                            placeholder={displayPlaceholder(
                              "Nhập số điện thoại",
                            )}
                            readOnly={readOnly}
                            error={
                              readOnly
                                ? undefined
                                : errors[`additionalContacts.${index}.phone`]
                            }
                          />
                          <div
                            className={styles.fieldRow}
                            style={{
                              pointerEvents: readOnly ? "none" : "auto",
                            }}
                          >
                            <Radio
                              label="Giới tính"
                              name={`additionalContactGender-${index}`}
                              options={genderOptions}
                              value={contact.gender}
                              onChange={(value) =>
                                handleAdditionalContactChange(
                                  index,
                                  "gender",
                                  value,
                                )
                              }
                              readOnly={readOnly}
                              error={
                                readOnly
                                  ? undefined
                                  : errors[
                                      `additionalContacts.${index}.gender`
                                    ]
                              }
                            />
                          </div>
                          <Input
                            name={`additionalContactEmail-${index}`}
                            label="Email liên hệ trực tiếp"
                            value={displayValue(contact.email)}
                            onChange={(value) =>
                              handleAdditionalContactChange(
                                index,
                                "email",
                                value,
                              )
                            }
                            placeholder={displayPlaceholder(
                              "Nhập địa chỉ email",
                            )}
                            readOnly={readOnly}
                            error={
                              readOnly
                                ? undefined
                                : errors[`additionalContacts.${index}.email`]
                            }
                          />
                        </div>
                      ))}

                      {!readOnly && (
                        <button
                          type="button"
                          className={styles.addMoreBtn}
                          onClick={handleAddContact}
                        >
                          <img src={Component1} alt="" />
                          <span>Thêm người phụ trách</span>
                        </button>
                      )}
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>

          {/* FOOTER ACTIONS TỰ ĐỘNG THEO MODE */}
          <div className={styles.actions}>
            {mode === "view" ? (
              <>
                <Button
                  text="Đóng"
                  primary={false}
                  onClick={() => navigate("/customers/partners")}
                />
                {hasPermission("6.3") && (
                  <Button
                    text="Chỉnh sửa"
                    onClick={() =>
                      navigate(
                        `/customers/partners/${loginCodeForEdit}/edit`,
                      )
                    }
                  />
                )}
              </>
            ) : mode === "create" ? (
              <>
                <Button
                  text="Hủy"
                  primary={false}
                  onClick={() => navigate(-1)}
                />
                <Button text="Thêm" loading={loading} onClick={handleSubmit} />
              </>
            ) : (
              <>
                <Button
                  text="Hủy"
                  primary={false}
                  onClick={() => navigate(-1)}
                />
                <Button text="Lưu" loading={loading} onClick={handleSubmit} />
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartnerForm;

