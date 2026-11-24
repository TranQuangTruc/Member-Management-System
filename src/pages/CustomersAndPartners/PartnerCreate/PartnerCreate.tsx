import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../components/Button/Button";
import { addPartnerApi } from "../../../services/apiPartner";
import type { PersonalInfoValues } from "../../../features/PartnerCreate/PersonalInfoSection";
import type { IndustryInfoValues } from "../../../features/PartnerCreate/IndustrySection";

import PartnerForm, {
  createEmptyContact,
  createEmptyValues,
  type ContactInfo,
  type FormValues,
} from "./PartnerForm";

import { validatePartner } from "../../../utils/validate/validatePartner";
import { validateCommonField } from "../../../utils/validate/validateCommon";
import { formatPhoneInput } from "../../../utils/formatCustomer";
import type { Partner, PartnerCategory, PartnerType } from "../../../types/typesPartner";

import styles from "./PartnerCreate.module.css";

const LIST_PATH = "/customers/partners";

const PartnerCreate = () => {
  // Trang tạo mới thông tin đối tác.
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [additionalContacts, setAdditionalContacts] = useState<ContactInfo[]>(
    [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * Validate mot truong bang validateCommon.
   */
  const validateField = (field: string, value: string) => {
    // Kiểm tra tính hợp lệ của trường và cập nhật danh sách lỗi.
    const error = validateCommonField(field, value);

    if (error) {
      setErrors((prev) => ({ ...prev, [field]: error }));
    } else {
      setErrors((prev) => {
        if (!prev[field]) return prev;

        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  /**
   * Cap nhat gia tri mot truong trong form.
   */
  const updateValue = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    // Cập nhật giá trị một trường trong form và validate lại.
    const normalizedValue =
      (key === "companyPhone" ||
        key === "leaderPhone" ||
        key === "contactPhone") &&
      typeof value === "string"
        ? formatPhoneInput(value)
        : value;

    setValues((prev) => ({ ...prev, [key]: normalizedValue }));

    if (typeof normalizedValue === "string") {
      validateField(key, normalizedValue);
    }
  };

  /**
   * Cap nhat thong tin ca nhan.
   */
  const handlePersonalInfoChange = (
    field: keyof PersonalInfoValues,
    value: string,
  ) => {
    // Cập nhật giá trị thông tin cá nhân của đối tác.
    const normalizedValue =
      field === "phone" ? formatPhoneInput(value) : value;

    setValues((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: normalizedValue },
    }));

    const key = `personalInfo.${field}`;
    validateField(key, normalizedValue);
  };

  /**
   * Cap nhat thong tin nganh va linh vuc.
   */
  const handleIndustryInfoChange = (
    field: keyof IndustryInfoValues,
    value: string | string[],
  ) => {
    // Cập nhật thông tin ngành và lĩnh vực hoạt động của đối tác.
    setValues((prev) => ({
      ...prev,
      industryInfo: { ...prev.industryInfo, [field]: value },
    }));
  };

  /**
   * Them nguoi phu trach moi.
   */
  const handleAddContact = () => {
    // Thêm một người phụ trách liên hệ mới vào danh sách bổ sung.
    setAdditionalContacts((prev) => [...prev, createEmptyContact()]);
  };

  /**
   * Cap nhat thong tin nguoi phu trach bo sung.
   */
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

  /**
   * Validate va luu thong tin doi tac qua API.
   */
  const handleSave = async () => {
    // Validate và lưu thông tin đối tác qua API.
    const nextErrors = validatePartner(values, additionalContacts);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const isIndividual = values.partnerType === "individual";

    const partnerCode = isIndividual
      ? values.personalInfo.loginCode
      : values.loginCode;

    const partnerName = isIndividual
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

    const newPartner: Partner = {
      loginCode: partnerCode.trim(),
      cardCode: cardCode.trim(),
      name: partnerName.trim(),
      partnerType: (isIndividual ? "individual" : "company") as PartnerType,
      category: ((category as PartnerCategory) || "vn"),
      isActive: true,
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

    try {
      await addPartnerApi(newPartner);
      navigate(LIST_PATH);
    } catch {
      // toast đã được gọi trong apiPartner
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Thêm đối tác</h1>

        <PartnerForm
          values={values}
          errors={errors}
          additionalContacts={additionalContacts}
          onValueChange={(key, value) => {
            updateValue(key, value);

            if (key === "partnerType") {
              setErrors({});
            }
          }}
          onPersonalInfoChange={handlePersonalInfoChange}
          onIndustryInfoChange={handleIndustryInfoChange}
          onAdditionalContactChange={handleAdditionalContactChange}
          onAddContact={handleAddContact}
        />

        <div className={styles.actions}>
          <Button text="Hủy" primary={false} onClick={() => navigate(-1)} />
          <Button text="Thêm" onClick={handleSave} />
        </div>
      </div>
    </div>
  );
};

export default PartnerCreate;
