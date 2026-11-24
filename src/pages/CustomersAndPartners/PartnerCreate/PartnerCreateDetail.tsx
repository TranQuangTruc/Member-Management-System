import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Button from "../../../components/Button/Button";
import { getPartnerByCode, updatePartnerApi } from "../../../services/apiPartner";

import type {
  Partner,
  PartnerCategory,
  PartnerType,
} from "../../../types/typesPartner";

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
import { usePermission } from "../../../hooks/usePermission";

import styles from "./PartnerCreate.module.css";

const LIST_PATH = "/customers/partners";

const formatGenderForForm = (g?: unknown): string => {
  // Định dạng giá trị giới tính sang dạng chuỗi phù hợp với form.
  if (g === true || g === 0 || String(g) === "0" || g === "male") return "male";
  if (g === false || g === 1 || String(g) === "1" || g === "female") return "female";
  return "";
};

/**
 * Chuyển thông tin đối tác từ API sang dữ liệu đầy đủ của form.
 */
const mapPartnerToForm = (partner: Partner): FormValues => {
  // Chuyển thông tin đối tác từ API sang dữ liệu đầy đủ của form.
  const values = createEmptyValues();

  values.partnerType = partner.partnerType;
  values.loginCode = partner.loginCode;
  values.cardCode = partner.cardCode;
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
    cardCode: partner.cardCode,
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

/**
 * Tách danh sách người phụ trách bổ sung từ contacts.
 */
const extractAdditionalContacts = (partner: Partner): ContactInfo[] => {
  // Tách danh sách người phụ trách bổ sung từ contacts.
  if (!partner.contacts || partner.contacts.length <= 1) return [];
  return partner.contacts.slice(1).map((c) => ({
    name: c.fullName || "",
    position: c.position || "",
    phone: c.phone || "",
    gender: formatGenderForForm(c.gender),
    email: c.email || "",
  }));
};

/**
 * Sao chép giá trị form để lưu trạng thái ban đầu.
 */
const cloneValues = (values: FormValues): FormValues => {
  // Sao chép giá trị form để lưu trạng thái ban đầu.
  return {
    ...values,
    personalInfo: { ...values.personalInfo },
    industryInfo: { ...values.industryInfo },
  };
};

/**
 * Xóa lỗi của một trường.
 */
const clearError = (
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>,
  field: string,
) => {
  // Xóa lỗi của một trường trong danh sách lỗi form.
  setErrors((prev) => {
    if (!prev[field]) return prev;

    const next = { ...prev };
    delete next[field];
    return next;
  });
};

const PartnerCreateDetail = () => {
  // Trang chi tiết và cập nhật đối tác.
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = usePermission();

  const isEditRoute = location.pathname.endsWith("/edit");

  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [originalValues, setOriginalValues] =
    useState<FormValues>(createEmptyValues);

  const [additionalContacts, setAdditionalContacts] = useState<ContactInfo[]>(
    [],
  );
  const [originalContacts, setOriginalContacts] = useState<ContactInfo[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isEditing, setIsEditing] = useState(isEditRoute);

  const readOnly = !isEditing;

  // Tải chi tiết đối tác từ API theo id
  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);

    getPartnerByCode(id)
      .then((data) => {
        if (!active || !data) return;
        setPartner(data);
        const formValues = mapPartnerToForm(data);
        const addContacts = extractAdditionalContacts(data);
        setValues(formValues);
        setOriginalValues(cloneValues(formValues));
        setAdditionalContacts(addContacts);
        setOriginalContacts(addContacts);
        setIsEditing(location.pathname.endsWith("/edit"));
      })
      .catch((err) => {
        console.error("Lỗi tải thông tin đối tác:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, location.pathname]);

  /**
   * Validate một trường bằng validateCommon.
   */
  const validateField = (field: string, value: string) => {
    // Kiểm tra tính hợp lệ của một trường trong form.
    const error = validateCommonField(field, value);

    if (error) {
      setErrors((prev) => ({ ...prev, [field]: error }));
    } else {
      clearError(setErrors, field);
    }
  };

  /**
   * Cập nhật giá trị một trường trong form.
   */
  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    // Cập nhật giá trị trường và validate trường đó.
    const normalizedValue =
      (key === "companyPhone" ||
        key === "leaderPhone" ||
        key === "contactPhone") &&
      typeof value === "string"
        ? (formatPhoneInput(value) as FormValues[K])
        : value;

    setValues((prev) => ({ ...prev, [key]: normalizedValue }));

    if (typeof normalizedValue === "string") {
      validateField(key, normalizedValue);
    }
  };

  /**
   * Cập nhật thông tin cá nhân.
   */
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

  /**
   * Cập nhật thông tin ngành và lĩnh vực.
   */
  const handleIndustryInfoChange = (
    field: keyof IndustryInfoValues,
    value: string | string[],
  ) => {
    // Cập nhật thông tin ngành nghề và lĩnh vực hoạt động.
    setValues((prev) => ({
      ...prev,
      industryInfo: { ...prev.industryInfo, [field]: value },
    }));
  };

  /**
   * Thêm người phụ trách mới.
   */
  const handleAddContact = () => {
    // Thêm một người phụ trách liên hệ mới vào danh sách bổ sung.
    setAdditionalContacts((prev) => [...prev, createEmptyContact()]);
  };

  /**
   * Cập nhật thông tin người phụ trách bổ sung.
   */
  const handleAdditionalContactChange = (
    index: number,
    field: keyof ContactInfo,
    value: string,
  ) => {
    // Cập nhật thông tin trường của người phụ trách bổ sung theo chỉ số.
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
   * Chuyển form sang trạng thái chỉnh sửa.
   */
  const handleEdit = () => {
    // Bật chế độ chỉnh sửa thông tin đối tác và lưu bản sao hiện tại.
    if (!id) return;

    setOriginalValues(cloneValues(values));
    setOriginalContacts(additionalContacts.map((contact) => ({ ...contact })));
    setErrors({});
    setIsEditing(true);

    navigate(`${LIST_PATH}/${id}/edit`);
  };

  /**
   * Hủy chỉnh sửa và khôi phục dữ liệu ban đầu.
   */
  const handleCancel = () => {
    // Hủy các thay đổi và khôi phục lại dữ liệu ban đầu.
    if (!isEditing) {
      navigate(LIST_PATH);
      return;
    }

    setValues(cloneValues(originalValues));
    setAdditionalContacts(originalContacts.map((contact) => ({ ...contact })));
    setErrors({});
    setIsEditing(false);

    navigate(`${LIST_PATH}/${id}`);
  };

  /**
   * Validate và cập nhật thông tin đối tác qua API.
   */
  const handleSave = async () => {
    // Validate và gửi yêu cầu cập nhật thông tin đối tác qua API.
    if (!partner || !id) return;

    const nextErrors = validatePartner(values, additionalContacts);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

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

    const updatedData: Partner = {
      loginCode: code.trim(),
      cardCode: cardCode.trim(),
      name: name.trim(),
      partnerType: (isIndividual ? "individual" : "company") as PartnerType,
      category: ((category as PartnerCategory) || "vn"),
      isActive: values.isActive ?? partner.isActive,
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
      await updatePartnerApi(id, updatedData);
      setPartner(updatedData);
      setOriginalValues(cloneValues(values));
      setOriginalContacts(additionalContacts.map((c) => ({ ...c })));
      setErrors({});
      setIsEditing(false);
      navigate(`${LIST_PATH}/${id}`);
    } catch {
      // toast đã được xử lý trong updatePartnerApi
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Đang tải thông tin đối tác...</h1>
        </div>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Không tìm thấy đối tác</h1>

          <div className={styles.actions}>
            <Button text="Đóng" primary={false} onClick={() => navigate(-1)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>
          {isEditing ? "Chỉnh sửa đối tác" : "Chi tiết đối tác"}
        </h1>

        <PartnerForm
          values={values}
          errors={errors}
          additionalContacts={additionalContacts}
          readOnly={readOnly}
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
          {isEditing ? (
            <>
              <Button text="Hủy" primary={false} onClick={handleCancel} />
              <Button text="Lưu" onClick={handleSave} />
            </>
          ) : (
            <>
              <Button text="Đóng" primary={false} onClick={() => navigate(LIST_PATH)} />
              {hasPermission("6.3") && (
                <Button text="Chỉnh sửa" onClick={handleEdit} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PartnerCreateDetail;
