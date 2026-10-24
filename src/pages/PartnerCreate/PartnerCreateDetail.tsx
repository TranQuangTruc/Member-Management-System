import { useEffect, useState, useSyncExternalStore } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Input from "../../components/Input/Input";
import Radio from "../../components/Radio/Radio";
import Button from "../../components/Button/Button";
import Component1 from "../../assets/icons/Component1.svg";

import PartnerTypeSection from "../../features/PartnerCreate/PartnerTypeSection";
import PersonalInfoSection, {
  type PersonalInfoValues,
} from "../../features/PartnerCreate/PersonalInfoSection";
import IndustrySection, {
  type IndustryInfoValues,
} from "../../features/PartnerCreate/IndustrySection";

import {
  getPartners,
  subscribePartners,
  updatePartner,
} from "../../data/partners.mock";

import type {
  Partner,
  PartnerCategory,
  PartnerType,
} from "../../types/typesPartner";

import styles from "./PartnerCreate.module.css";

const LIST_PATH = "/customers/partners";

const regionOptions = [
  { label: "Việt Nam", value: "vn" },
  { label: "Quốc tế", value: "intl" },
];

const genderOptions = [
  { label: "Nam", value: "male" },
  { label: "Nữ", value: "female" },
];

type FormValues = {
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
};

type ContactInfo = {
  name: string;
  position: string;
  phone: string;
  gender: string;
  email: string;
};

const createEmptyContact = (): ContactInfo => ({
  name: "",
  position: "",
  phone: "",
  gender: "",
  email: "",
});

const createEmptyValues = (): FormValues => ({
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
    partnerCode: "",
    cardCode: "",
    fullName: "",
    position: "",
    phone: "",
    emailRegion: "",
    organization: "",
  },
  industryInfo: {
    industry: "",
    field: "",
  },
});

// Chuyen du lieu Partner sang du lieu hien thi tren form
const mapPartnerToForm = (partner: Partner): FormValues => {
  const values = createEmptyValues();

  values.partnerType = partner.partnerType;
  values.loginCode = partner.partnerCode;
  values.cardCode = partner.cardCode;
  values.companyNameVi = partner.name;
  values.category1 = partner.category;

  values.personalInfo = {
    ...values.personalInfo,
    partnerCode: partner.partnerCode,
    cardCode: partner.cardCode,
    fullName: partner.name,
    emailRegion: partner.category,
  };

  return values;
};

const PartnerCreateDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const partners = useSyncExternalStore(
    subscribePartners,
    getPartners,
    getPartners,
  );

  const partner = partners.find((item) => item.id === id);

  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [originalValues, setOriginalValues] =
    useState<FormValues>(createEmptyValues);
  const [additionalContacts, setAdditionalContacts] = useState<ContactInfo[]>(
    [],
  );
  const [originalContacts, setOriginalContacts] = useState<ContactInfo[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  const readOnly = !isEditing;

  // Nap thong tin doi tac khi mo trang chi tiet
  useEffect(() => {
    if (!partner) return;

    const formValues = mapPartnerToForm(partner);

    setValues(formValues);
    setOriginalValues(formValues);
    setAdditionalContacts([]);
    setOriginalContacts([]);
    setIsEditing(false);
  }, [partner]);

  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handlePersonalInfoChange = (
    field: keyof PersonalInfoValues,
    value: string,
  ) => {
    setValues((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  const handleIndustryInfoChange = (
    field: keyof IndustryInfoValues,
    value: string | string[],
  ) => {
    setValues((prev) => ({
      ...prev,
      industryInfo: {
        ...prev.industryInfo,
        [field]: value,
      },
    }));
  };

  const handleAddContact = () => {
    setAdditionalContacts((prev) => [...prev, createEmptyContact()]);
  };

  const handleAdditionalContactChange = (
    index: number,
    field: keyof ContactInfo,
    value: string,
  ) => {
    setAdditionalContacts((prev) =>
      prev.map((contact, i) =>
        i === index
          ? {
              ...contact,
              [field]: value,
            }
          : contact,
      ),
    );
  };

  const handleEdit = () => {
    const snapshot: FormValues = {
      ...values,
      personalInfo: { ...values.personalInfo },
      industryInfo: { ...values.industryInfo },
    };

    setOriginalValues(snapshot);
    setOriginalContacts(additionalContacts.map((contact) => ({ ...contact })));
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (!isEditing) {
      navigate(LIST_PATH);
      return;
    }

    setValues({
      ...originalValues,
      personalInfo: { ...originalValues.personalInfo },
      industryInfo: { ...originalValues.industryInfo },
    });

    setAdditionalContacts(originalContacts.map((contact) => ({ ...contact })));

    setIsEditing(false);
  };

  const handleSave = () => {
    if (!partner || !id) return;

    const isIndividual = values.partnerType === "individual";

    const partnerCode = (
      isIndividual ? values.personalInfo.partnerCode : values.loginCode
    ).trim();

    const name = (
      isIndividual ? values.personalInfo.fullName : values.companyNameVi
    ).trim();

    const cardCode = (
      isIndividual ? values.personalInfo.cardCode : values.cardCode
    ).trim();

    const category = (
      isIndividual ? values.personalInfo.emailRegion : values.category1
    ) as PartnerCategory;

    if (!partnerCode || !name) {
      window.alert("Vui lòng nhập mã đối tác và tên đối tác.");
      return;
    }

    if (!category) {
      window.alert("Vui lòng chọn phân loại đối tác.");
      return;
    }

    if (category !== "vn" && category !== "intl") {
      window.alert("Phân loại đối tác không hợp lệ.");
      return;
    }

    updatePartner(id, {
      partnerCode,
      cardCode,
      name,
      partnerType: (isIndividual ? "individual" : "company") as PartnerType,
      category,
      // Giu nguyen trang thai hien tai
      isActive: partner.isActive,
    });

    setIsEditing(false);
  };

  if (!partner) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Không tìm thấy đối tác</h1>

          <div className={styles.actions}>
            <Button
              text="Đóng"
              primary={false}
              onClick={() => navigate(LIST_PATH)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Chi tiết đối tác</h1>

        <div className={styles.formGrid}>
          <div className={styles.leftColumn}>
            <section className={styles.sectionGroup}>
              <h2 className={styles.sectionTitle}>Loại đối tác</h2>

              <PartnerTypeSection
                value={values.partnerType}
                onChange={(value) => updateValue("partnerType", value)}
                readOnly={readOnly}
              />
            </section>

            {values.partnerType === "individual" ? (
              <section className={styles.sectionGroup}>
                <h2 className={styles.sectionTitle}>1. Thông tin cá nhân</h2>

                <PersonalInfoSection
                  values={values.personalInfo}
                  onChange={handlePersonalInfoChange}
                  readOnly={readOnly}
                />
              </section>
            ) : (
              <section className={styles.sectionGroup}>
                <h2 className={styles.sectionTitle}>
                  1. Thông tin doanh nghiệp
                </h2>

                <div className={styles.sectionCard}>
                  <Input
                    name="loginCode"
                    label="Mã đăng nhập"
                    value={values.loginCode}
                    onChange={(value) => updateValue("loginCode", value)}
                    placeholder="Nhập mã Khách hàng"
                    required
                    readOnly={readOnly}
                  />

                  <Input
                    name="cardCode"
                    label="Mã thẻ"
                    value={values.cardCode}
                    onChange={(value) => updateValue("cardCode", value)}
                    placeholder="Nhập mã thẻ"
                    readOnly={readOnly}
                  />

                  <Input
                    name="companyNameVi"
                    label="Tên doanh nghiệp (Tiếng Việt)"
                    value={values.companyNameVi}
                    onChange={(value) => updateValue("companyNameVi", value)}
                    placeholder="Nhập tên doanh nghiệp"
                    required
                    readOnly={readOnly}
                  />

                  <Input
                    name="companyNameEn"
                    label="Tên doanh nghiệp (Tiếng Anh)"
                    value={values.companyNameEn}
                    onChange={(value) => updateValue("companyNameEn", value)}
                    placeholder="Nhập tên doanh nghiệp"
                    readOnly={readOnly}
                  />

                  <Input
                    name="companyNameShort"
                    label="Tên doanh nghiệp (Tên viết tắt)"
                    value={values.companyNameShort}
                    onChange={(value) => updateValue("companyNameShort", value)}
                    placeholder="Nhập tên doanh nghiệp"
                    readOnly={readOnly}
                  />

                  <div className={styles.fieldRow}>
                    <Radio
                      label="Phân loại"
                      required
                      name="category1"
                      options={regionOptions}
                      value={values.category1}
                      onChange={(value) => updateValue("category1", value)}
                      readOnly={readOnly}
                    />
                  </div>

                  <Input
                    name="headquartersAddress"
                    label="Địa chỉ trụ sở chính"
                    value={values.headquartersAddress}
                    onChange={(value) =>
                      updateValue("headquartersAddress", value)
                    }
                    placeholder="Nhập địa chỉ trụ sở chính"
                    required
                    readOnly={readOnly}
                  />

                  <Input
                    name="branchAddress"
                    label="Địa chỉ văn phòng giao dịch"
                    value={values.branchAddress}
                    onChange={(value) => updateValue("branchAddress", value)}
                    placeholder="Nhập địa chỉ văn phòng giao dịch"
                    readOnly={readOnly}
                  />

                  <Input
                    name="taxCode"
                    label="Mã số thuế"
                    value={values.taxCode}
                    onChange={(value) => updateValue("taxCode", value)}
                    placeholder="Nhập mã số thuế"
                    readOnly={readOnly}
                  />

                  <Input
                    name="companyPhone"
                    label="Số điện thoại"
                    value={values.companyPhone}
                    onChange={(value) => updateValue("companyPhone", value)}
                    placeholder="Nhập số điện thoại"
                    readOnly={readOnly}
                  />

                  <Input
                    name="website"
                    label="Website"
                    value={values.website}
                    onChange={(value) => updateValue("website", value)}
                    placeholder="Nhập website"
                    readOnly={readOnly}
                  />
                </div>
              </section>
            )}
          </div>

          <div className={styles.rightColumn}>
            {values.partnerType === "individual" ? (
              <section className={styles.sectionGroup}>
                <h2 className={styles.sectionTitle}>2. Ngành - Lĩnh vực</h2>

                <IndustrySection
                  values={values.industryInfo}
                  onChange={handleIndustryInfoChange}
                  readOnly={readOnly}
                />
              </section>
            ) : (
              <>
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>3. Lãnh đạo đơn vị</h2>

                  <div className={`${styles.sectionCard} ${styles.leaderCard}`}>
                    <Input
                      name="leaderName"
                      label="Họ và tên"
                      value={values.leaderName}
                      onChange={(value) => updateValue("leaderName", value)}
                      placeholder="Nhập họ và tên"
                      readOnly={readOnly}
                    />

                    <Input
                      name="leaderPosition"
                      label="Chức vụ"
                      value={values.leaderPosition}
                      onChange={(value) => updateValue("leaderPosition", value)}
                      placeholder="Nhập chức vụ"
                      readOnly={readOnly}
                    />

                    <Input
                      name="leaderPhone"
                      label="Số điện thoại"
                      value={values.leaderPhone}
                      onChange={(value) => updateValue("leaderPhone", value)}
                      placeholder="Nhập số điện thoại"
                      readOnly={readOnly}
                    />

                    <div className={styles.fieldRow}>
                      <Radio
                        label="Giới tính"
                        name="leaderGender"
                        options={genderOptions}
                        value={values.leaderGender}
                        onChange={(value) => updateValue("leaderGender", value)}
                        readOnly={readOnly}
                      />
                    </div>

                    <Input
                      name="leaderEmail"
                      label="Email liên hệ trực tiếp"
                      value={values.leaderEmail}
                      onChange={(value) => updateValue("leaderEmail", value)}
                      placeholder="Nhập địa chỉ email"
                      required
                      readOnly={readOnly}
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
                      value={values.contactName}
                      onChange={(value) => updateValue("contactName", value)}
                      placeholder="Nhập họ và tên"
                      readOnly={readOnly}
                    />

                    <Input
                      name="contactPosition"
                      label="Chức vụ"
                      value={values.contactPosition}
                      onChange={(value) =>
                        updateValue("contactPosition", value)
                      }
                      placeholder="Nhập chức vụ"
                      readOnly={readOnly}
                    />

                    <Input
                      name="contactPhone"
                      label="Số điện thoại"
                      value={values.contactPhone}
                      onChange={(value) => updateValue("contactPhone", value)}
                      placeholder="Nhập số điện thoại"
                      readOnly={readOnly}
                    />

                    <div className={styles.fieldRow}>
                      <Radio
                        label="Giới tính"
                        name="contactGender"
                        options={genderOptions}
                        value={values.contactGender}
                        onChange={(value) =>
                          updateValue("contactGender", value)
                        }
                        readOnly={readOnly}
                      />
                    </div>

                    <Input
                      name="contactEmail"
                      label="Email liên hệ trực tiếp"
                      value={values.contactEmail}
                      onChange={(value) => updateValue("contactEmail", value)}
                      placeholder="Nhập địa chỉ email"
                      required
                      readOnly={readOnly}
                    />

                    {additionalContacts.map((contact, index) => (
                      <div key={index} className={styles.additionalContact}>
                        <h3 className={styles.sectionTitle}>
                          Người phụ trách {index + 2}
                        </h3>

                        <Input
                          name={`additionalContactName-${index}`}
                          label="Họ và tên"
                          value={contact.name}
                          onChange={(value) =>
                            handleAdditionalContactChange(index, "name", value)
                          }
                          placeholder="Nhập họ và tên"
                          readOnly={readOnly}
                        />

                        <Input
                          name={`additionalContactPosition-${index}`}
                          label="Chức vụ"
                          value={contact.position}
                          onChange={(value) =>
                            handleAdditionalContactChange(
                              index,
                              "position",
                              value,
                            )
                          }
                          placeholder="Nhập chức vụ"
                          readOnly={readOnly}
                        />

                        <Input
                          name={`additionalContactPhone-${index}`}
                          label="Số điện thoại"
                          value={contact.phone}
                          onChange={(value) =>
                            handleAdditionalContactChange(index, "phone", value)
                          }
                          placeholder="Nhập số điện thoại"
                          readOnly={readOnly}
                        />

                        <div className={styles.fieldRow}>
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
                          />
                        </div>

                        <Input
                          name={`additionalContactEmail-${index}`}
                          label="Email liên hệ trực tiếp"
                          value={contact.email}
                          onChange={(value) =>
                            handleAdditionalContactChange(index, "email", value)
                          }
                          placeholder="Nhập địa chỉ email"
                          readOnly={readOnly}
                        />
                      </div>
                    ))}

                    {isEditing && (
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

        <div className={styles.actions}>
          <Button
            text={isEditing ? "Hủy" : "Đóng"}
            primary={false}
            onClick={handleCancel}
          />

          {isEditing ? (
            <Button text="Lưu" onClick={handleSave} />
          ) : (
            <Button text="Chỉnh sửa" onClick={handleEdit} />
          )}
        </div>
      </div>
    </div>
  );
};

export default PartnerCreateDetail;
