import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../components/Button/Button";
import { addPartner } from "../../../data/partners.mock";
import type { PersonalInfoValues } from "../../../features/PartnerCreate/PersonalInfoSection";
import type { IndustryInfoValues } from "../../../features/PartnerCreate/IndustrySection";

import PartnerForm, {
  createEmptyContact,
  createEmptyValues,
  type ContactInfo,
  type FormValues,
} from "./PartnerForm";

import styles from "./PartnerCreate.module.css";

const LIST_PATH = "/customers/partners";
const VALID_CATEGORIES = ["vn", "intl"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^0\d{9,10}$/;

const getErrorMessage = (fieldName: string) =>
  `Vui lòng nhập ${fieldName}`;

type RequiredField = {
  name: string;
  key: string;
  value: string;
  label: string;
};

// Lay danh sach truong bat buoc theo loai doi tac.
const getRequiredFields = (values: FormValues): RequiredField[] =>
  values.partnerType === "individual"
    ? [
        {
          name: "partnerCode",
          key: "personalInfo.partnerCode",
          value: values.personalInfo.partnerCode,
          label: "Mã đối tác",
        },
        {
          name: "fullName",
          key: "personalInfo.fullName",
          value: values.personalInfo.fullName,
          label: "Họ và tên",
        },
      ]
    : [
        {
          name: "loginCode",
          key: "loginCode",
          value: values.loginCode,
          label: "Mã đăng nhập",
        },
        {
          name: "companyNameVi",
          key: "companyNameVi",
          value: values.companyNameVi,
          label: "Tên doanh nghiệp (Tiếng Việt)",
        },
        {
          name: "headquartersAddress",
          key: "headquartersAddress",
          value: values.headquartersAddress,
          label: "Địa chỉ trụ sở chính",
        },
        {
          name: "leaderEmail",
          key: "leaderEmail",
          value: values.leaderEmail,
          label: "Email lãnh đạo",
        },
        {
          name: "contactEmail",
          key: "contactEmail",
          value: values.contactEmail,
          label: "Email phụ trách kết nối",
        },
      ];

// Kiem tra email va hien loi tai dung truong.
const validateEmail = (
  key: string,
  value: string,
  nextErrors: Record<string, string>,
  required = false,
  label = "Email",
) => {
  const email = value.trim();

  if (required && !email) {
    nextErrors[key] = getErrorMessage(label);
    return;
  }

  if (email && !EMAIL_REGEX.test(email)) {
    nextErrors[key] = "Email không hợp lệ";
  }
};

// Kiem tra so dien thoai Viet Nam gom 10 hoac 11 chu so, bat dau bang 0.
const validatePhone = (
  key: string,
  value: string,
  nextErrors: Record<string, string>,
) => {
  const phone = value.trim();

  if (phone && !PHONE_REGEX.test(phone)) {
    nextErrors[key] = "Số điện thoại không hợp lệ";
  }
};

// Cap nhat mot loi va xoa loi cu neu gia tri da hop le.
const updateFieldError = (
  key: string,
  value: string,
  setErrors: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >,
  type: "email" | "phone",
  required = false,
  label = "Email",
) => {
  const nextErrors: Record<string, string> = {};

  if (type === "email") {
    validateEmail(key, value, nextErrors, required, label);
  } else {
    validatePhone(key, value, nextErrors);
  }

  setErrors((previous) => {
    const next = { ...previous };

    if (nextErrors[key]) {
      next[key] = nextErrors[key];
    } else {
      delete next[key];
    }

    return next;
  });
};

const PartnerCreate = () => {
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [additionalContacts, setAdditionalContacts] = useState<ContactInfo[]>(
    [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Cap nhat gia tri va kiem tra dinh dang email, so dien thoai khi nhap.
  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((previous) => ({ ...previous, [key]: value }));

    const fieldValue = String(value);

    if (key === "leaderEmail" || key === "contactEmail") {
      updateFieldError(
        String(key),
        fieldValue,
        setErrors,
        "email",
        true,
        key === "leaderEmail"
          ? "Email lãnh đạo"
          : "Email phụ trách kết nối",
      );
      return;
    }

    if (
      key === "companyPhone" ||
      key === "leaderPhone" ||
      key === "contactPhone"
    ) {
      updateFieldError(String(key), fieldValue, setErrors, "phone");
      return;
    }

    setErrors((previous) => {
      if (!previous[String(key)]) return previous;

      const next = { ...previous };
      delete next[String(key)];
      return next;
    });
  };

  // Cap nhat thong tin ca nhan cua doi tac.
  const handlePersonalInfoChange = (
    field: keyof PersonalInfoValues,
    value: string,
  ) => {
    setValues((previous) => ({
      ...previous,
      personalInfo: {
        ...previous.personalInfo,
        [field]: value,
      },
    }));

    if (field === "phone") {
      updateFieldError(
        "personalInfo.phone",
        value,
        setErrors,
        "phone",
      );
      return;
    }

    setErrors((previous) => {
      const key = `personalInfo.${field}`;
      if (!previous[key]) return previous;

      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  // Cap nhat thong tin nganh va linh vuc.
  const handleIndustryInfoChange = (
    field: keyof IndustryInfoValues,
    value: string | string[],
  ) => {
    setValues((previous) => ({
      ...previous,
      industryInfo: {
        ...previous.industryInfo,
        [field]: value,
      },
    }));
  };

  // Them mot nguoi phu trach ket noi.
  const handleAddContact = () => {
    setAdditionalContacts((previous) => [
      ...previous,
      createEmptyContact(),
    ]);
  };

  // Cap nhat thong tin va kiem tra email, so dien thoai cua nguoi phu trach.
  const handleAdditionalContactChange = (
    index: number,
    field: keyof ContactInfo,
    value: string,
  ) => {
    setAdditionalContacts((previous) =>
      previous.map((contact, currentIndex) =>
        currentIndex === index
          ? { ...contact, [field]: value }
          : contact,
      ),
    );

    const key = `additionalContacts.${index}.${field}`;

    if (field === "email") {
      updateFieldError(key, value, setErrors, "email");
    } else if (field === "phone") {
      updateFieldError(key, value, setErrors, "phone");
    }
  };

  // Kiem tra truong khi nguoi dung nhan Enter.
  const validateField = (name: string) => {
    const field = getRequiredFields(values).find(
      (item) => item.name === name,
    );

    if (field && !field.value.trim()) {
      setErrors((previous) => ({
        ...previous,
        [field.key]: getErrorMessage(field.label),
      }));

      return false;
    }

    if (name === "leaderEmail" || name === "contactEmail") {
      const value =
        name === "leaderEmail" ? values.leaderEmail : values.contactEmail;

      const nextErrors: Record<string, string> = {};

      validateEmail(
        name,
        value,
        nextErrors,
        true,
        name === "leaderEmail"
          ? "Email lãnh đạo"
          : "Email phụ trách kết nối",
      );

      setErrors((previous) => {
        const next = { ...previous };

        if (nextErrors[name]) {
          next[name] = nextErrors[name];
        } else {
          delete next[name];
        }

        return next;
      });

      return !nextErrors[name];
    }

    return true;
  };

  // Kiem tra toan bo du lieu truoc khi them doi tac.
  const handleSave = () => {
    const isIndividual = values.partnerType === "individual";
    const nextErrors: Record<string, string> = {};

    getRequiredFields(values).forEach(({ key, value, label }) => {
      if (!value.trim()) {
        nextErrors[key] = getErrorMessage(label);
      }
    });

    const category = isIndividual
      ? values.personalInfo.emailRegion
      : values.category1;

    if (!isIndividual && (!category || !VALID_CATEGORIES.includes(category))) {
      nextErrors.category1 = getErrorMessage("Phân loại");
    }

    if (!isIndividual) {
      validateEmail(
        "leaderEmail",
        values.leaderEmail,
        nextErrors,
        true,
        "Email lãnh đạo",
      );

      validateEmail(
        "contactEmail",
        values.contactEmail,
        nextErrors,
        true,
        "Email phụ trách kết nối",
      );

      validatePhone("companyPhone", values.companyPhone, nextErrors);
      validatePhone("leaderPhone", values.leaderPhone, nextErrors);
      validatePhone("contactPhone", values.contactPhone, nextErrors);

      additionalContacts.forEach((contact, index) => {
        validateEmail(
          `additionalContacts.${index}.email`,
          contact.email,
          nextErrors,
        );

        validatePhone(
          `additionalContacts.${index}.phone`,
          contact.phone,
          nextErrors,
        );
      });
    } else {
      validatePhone(
        "personalInfo.phone",
        values.personalInfo.phone,
        nextErrors,
      );
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    addPartner({
      partnerCode: (
        isIndividual
          ? values.personalInfo.partnerCode
          : values.loginCode
      ).trim(),
      cardCode: (
        isIndividual
          ? values.personalInfo.cardCode
          : values.cardCode
      ).trim(),
      name: (
        isIndividual
          ? values.personalInfo.fullName
          : values.companyNameVi
      ).trim(),
      partnerType: isIndividual ? "individual" : "company",
      category: category as "vn" | "intl",
      isActive: true,
    });

    navigate(LIST_PATH);
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Thêm đối tác</h1>

        <PartnerForm
          values={values}
          errors={errors}
          onValidateField={validateField}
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
          <Button
            text="Hủy"
            primary={false}
            onClick={() => navigate(LIST_PATH)}
          />

          <Button text="Thêm" onClick={handleSave} />
        </div>
      </div>
    </div>
  );
};

export default PartnerCreate;