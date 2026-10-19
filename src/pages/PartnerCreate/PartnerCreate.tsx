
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
  addPartner,
  getPartners,
  subscribePartners,
  updatePartner,
} from "../../data/partners.mock";
import type { Partner } from "../../types/typesPartner";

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

const PartnerCreate = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const partners = useSyncExternalStore(
    subscribePartners,
    getPartners,
    getPartners,
  );

  const isDetail = Boolean(id);
  const partner = partners.find((item) => item.id === id);

  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [originalValues, setOriginalValues] =
    useState<FormValues | null>(null);

  const readOnly = isDetail && !isEditing;

  useEffect(() => {
    if (!isDetail || !partner) return;

    const initial = createEmptyValues();

    initial.partnerType = partner.partnerType;
    initial.loginCode = partner.partnerCode;
    initial.cardCode = partner.cardCode;
    initial.companyNameVi = partner.name;
    initial.category1 = partner.category;

    initial.personalInfo = {
      ...initial.personalInfo,
      partnerCode: partner.partnerCode,
      cardCode: partner.cardCode,
      fullName: partner.name,
      emailRegion: partner.category,
    };

    setValues(initial);
    setOriginalValues(initial);
    setIsEditing(false);
  }, [isDetail, partner]);

  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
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

  const handleCancel = () => {
    if (isDetail && isEditing) {
      if (originalValues) {
        setValues({
          ...originalValues,
          personalInfo: { ...originalValues.personalInfo },
          industryInfo: { ...originalValues.industryInfo },
        });
      }

      setIsEditing(false);
      return;
    }

    navigate(LIST_PATH);
  };

  const handleEdit = () => {
    setOriginalValues({
      ...values,
      personalInfo: { ...values.personalInfo },
      industryInfo: { ...values.industryInfo },
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    const isIndividual = values.partnerType === "individual";

    const partnerCode = (
      isIndividual
        ? values.personalInfo.partnerCode
        : values.loginCode
    ).trim();

    const name = (
      isIndividual
        ? values.personalInfo.fullName
        : values.companyNameVi
    ).trim();

    const cardCode = isIndividual
      ? values.personalInfo.cardCode.trim()
      : values.cardCode.trim();

    const category = isIndividual
      ? values.personalInfo.emailRegion
      : values.category1;

    if (!partnerCode || !name || !category) {
      window.alert("Vui lòng điền đầy đủ mã đối tác, tên và phân loại.");
      return;
    }

    if (!isDetail) {
      addPartner({
        partnerCode,
        cardCode,
        name,
        partnerType: isIndividual ? "individual" : "company",
        category: category as "vn" | "intl",
        isActive: true,
      });

      navigate(LIST_PATH);
      return;
    }

    updatePartner(id!, {
      partnerCode,
      cardCode,
      name,
      partnerType: isIndividual ? "individual" : "company",
      category: category as "vn" | "intl" | "",
    });

  setIsEditing(false);
  navigate(LIST_PATH);
  };

  if (isDetail && !partner) {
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

  const fieldProps = readOnly ? { readOnly: true } : {};

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>
          {isDetail ? "Chi tiết đối tác" : "Thêm đối tác"}
        </h1>

        <fieldset
          disabled={readOnly}
          className={`${styles.detailFieldset} ${
            readOnly ? styles.detailReadOnly : ""
          }`}
        >
          <div className={styles.formGrid}>
            <div className={styles.leftColumn}>
              <section className={styles.sectionGroup}>
                <h2 className={styles.sectionTitle}>Loại đối tác</h2>
                <PartnerTypeSection
                  value={values.partnerType}
                  onChange={(v) => updateValue("partnerType", v)}
                />
              </section>

              {values.partnerType === "individual" ? (
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>
                    1. Thông tin cá nhân
                  </h2>
                  <PersonalInfoSection
                    values={values.personalInfo}
                    onChange={handlePersonalInfoChange}
                  />
                </section>
              ) : (
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>
                    1. Thông tin doanh nghiệp
                  </h2>

                  <div className={styles.sectionCard}>
                    <Input
                      label="Mã đăng nhập"
                      value={values.loginCode}
                      onChange={(v) => updateValue("loginCode", v)}
                      placeholder="Nhập mã Khách hàng"
                      required
                      {...fieldProps}
                    />

                    <Input
                      label="Mã thẻ"
                      value={values.cardCode}
                      onChange={(v) => updateValue("cardCode", v)}
                      placeholder="Nhập mã thẻ"
                      {...fieldProps}
                    />

                    <Input
                      label="Tên doanh nghiệp (Tiếng Việt)"
                      value={values.companyNameVi}
                      onChange={(v) => updateValue("companyNameVi", v)}
                      placeholder="Nhập tên doanh nghiệp"
                      required
                      {...fieldProps}
                    />

                    <Input
                      label="Tên doanh nghiệp (Tiếng Anh)"
                      value={values.companyNameEn}
                      onChange={(v) => updateValue("companyNameEn", v)}
                      placeholder="Nhập tên doanh nghiệp"
                      {...fieldProps}
                    />

                    <Input
                      label="Tên doanh nghiệp (Tên viết tắt)"
                      value={values.companyNameShort}
                      onChange={(v) => updateValue("companyNameShort", v)}
                      placeholder="Nhập tên doanh nghiệp"
                      {...fieldProps}
                    />

                    <div className={styles.fieldRow}>
                      <Radio
                        label="Phân loại"
                        required
                        name="category1"
                        options={regionOptions}
                        value={values.category1}
                        onChange={(v) => updateValue("category1", v)}
                      />
                    </div>

                    <Input
                      label="Địa chỉ trụ sở chính"
                      value={values.headquartersAddress}
                      onChange={(v) => updateValue("headquartersAddress", v)}
                      placeholder="Nhập địa chỉ trụ sở chính"
                      required
                      {...fieldProps}
                    />

                    <Input
                      label="Địa chỉ văn phòng giao dịch"
                      value={values.branchAddress}
                      onChange={(v) => updateValue("branchAddress", v)}
                      placeholder="Nhập địa chỉ văn phòng giao dịch"
                      {...fieldProps}
                    />

                    <Input
                      label="Mã số thuế"
                      value={values.taxCode}
                      onChange={(v) => updateValue("taxCode", v)}
                      placeholder="Nhập mã số thuế"
                      {...fieldProps}
                    />

                    <Input
                      label="Số điện thoại"
                      value={values.companyPhone}
                      onChange={(v) => updateValue("companyPhone", v)}
                      placeholder="Nhập số điện thoại"
                      {...fieldProps}
                    />

                    <Input
                      label="Website"
                      value={values.website}
                      onChange={(v) => updateValue("website", v)}
                      placeholder="Nhập website"
                      {...fieldProps}
                    />
                  </div>
                </section>
              )}
            </div>

            <div className={styles.rightColumn}>
              {values.partnerType === "individual" ? (
                <section className={styles.sectionGroup}>
                  <h2 className={styles.sectionTitle}>
                    2. Ngành - Lĩnh vực
                  </h2>
                  <IndustrySection
                    values={values.industryInfo}
                    onChange={handleIndustryInfoChange}
                  />
                </section>
              ) : (
                <>
                  <section className={styles.sectionGroup}>
                    <h2 className={styles.sectionTitle}>
                      3. Lãnh đạo đơn vị
                    </h2>

                    <div className={styles.sectionCard}>
                      <Input
                        label="Họ và tên"
                        value={values.leaderName}
                        onChange={(v) => updateValue("leaderName", v)}
                        placeholder="Nhập họ và tên"
                        {...fieldProps}
                      />
                      <Input
                        label="Chức vụ"
                        value={values.leaderPosition}
                        onChange={(v) => updateValue("leaderPosition", v)}
                        placeholder="Nhập chức vụ"
                        {...fieldProps}
                      />
                      <Input
                        label="Số điện thoại"
                        value={values.leaderPhone}
                        onChange={(v) => updateValue("leaderPhone", v)}
                        placeholder="Nhập số điện thoại"
                        {...fieldProps}
                      />

                      <div className={styles.fieldRow}>
                        <Radio
                          label="Giới tính"
                          name="leaderGender"
                          options={genderOptions}
                          value={values.leaderGender}
                          onChange={(v) => updateValue("leaderGender", v)}
                        />
                      </div>

                      <Input
                        label="Email liên hệ trực tiếp"
                        value={values.leaderEmail}
                        onChange={(v) => updateValue("leaderEmail", v)}
                        placeholder="Nhập địa chỉ email"
                        required
                        {...fieldProps}
                      />
                    </div>
                  </section>

                  <section className={styles.sectionGroup}>
                    <h2 className={styles.sectionTitle}>
                      4. Phụ trách kết nối
                    </h2>

                    <div className={styles.sectionCard}>
                      <Input
                        label="Họ và tên"
                        value={values.contactName}
                        onChange={(v) => updateValue("contactName", v)}
                        placeholder="Nhập họ và tên"
                        {...fieldProps}
                      />
                      <Input
                        label="Chức vụ"
                        value={values.contactPosition}
                        onChange={(v) => updateValue("contactPosition", v)}
                        placeholder="Nhập chức vụ"
                        {...fieldProps}
                      />
                      <Input
                        label="Số điện thoại"
                        value={values.contactPhone}
                        onChange={(v) => updateValue("contactPhone", v)}
                        placeholder="Nhập số điện thoại"
                        {...fieldProps}
                      />

                      <div className={styles.fieldRow}>
                        <Radio
                          label="Giới tính"
                          name="contactGender"
                          options={genderOptions}
                          value={values.contactGender}
                          onChange={(v) => updateValue("contactGender", v)}
                        />
                      </div>

                      <Input
                        label="Email liên hệ trực tiếp"
                        value={values.contactEmail}
                        onChange={(v) => updateValue("contactEmail", v)}
                        placeholder="Nhập địa chỉ email"
                        required
                        {...fieldProps}
                      />

                      {!readOnly && (
                        <button
                          type="button"
                          className={styles.addMoreBtn}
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
        </fieldset>

        <div className={styles.actions}>
          {isDetail ? (
            <>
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
            </>
          ) : (
            <>
              <Button
                text="Huỷ"
                primary={false}
                onClick={handleCancel}
              />
              <Button text="Thêm" onClick={handleSave} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PartnerCreate;
