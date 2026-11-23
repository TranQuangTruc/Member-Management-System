import React from "react";
import Select from "../../components/Select/Select";
import { useCategoryOptions } from "../../hooks/useCategoryOptions";
import styles from "../../pages/CustomersAndPartners/PartnerCreate/PartnerCreate.module.css";

export type IndustryInfoValues = {
  industry: string | string[];
  field: string | string[];
};

type Props = {
  values: IndustryInfoValues;
  onChange: (field: keyof IndustryInfoValues, value: string | string[]) => void;
  readOnly?: boolean;
};

const IndustrySection = ({ values, onChange, readOnly = false }: Props) => {
  const selectedIndustry = Array.isArray(values.industry)
    ? values.industry[0]
    : values.industry;

  const { industries, fields } = useCategoryOptions(selectedIndustry);

  const blockInteraction = (event: React.SyntheticEvent) => {
    if (readOnly) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <div
      className={`${styles.sectionCard} ${
        readOnly ? styles.industryReadOnly : ""
      }`}
    >
      <div
        className={readOnly ? styles.readOnlySelect : undefined}
        onMouseDownCapture={blockInteraction}
        onClickCapture={blockInteraction}
        onKeyDownCapture={blockInteraction}
        title={readOnly ? "Không thể chỉnh sửa ở chế độ chi tiết" : undefined}
      >
        <Select
          label="Ngành"
          value={values.industry}
          onChange={(value) => {
            if (readOnly) return;
            onChange("industry", value);
            onChange("field", "");
          }}
          placeholder="Chọn ngành"
          readOnly={readOnly}
          options={industries}
        />
      </div>

      <div
        className={readOnly ? styles.readOnlySelect : undefined}
        onMouseDownCapture={blockInteraction}
        onClickCapture={blockInteraction}
        onKeyDownCapture={blockInteraction}
        title={readOnly ? "Không thể chỉnh sửa ở chế độ chi tiết" : undefined}
      >
        <Select
          label="Lĩnh vực"
          value={values.field}
          onChange={(value) => {
            if (!readOnly) onChange("field", value);
          }}
          placeholder="Chọn lĩnh vực"
          readOnly={readOnly}
          options={fields}
        />
      </div>
    </div>
  );
};

export default IndustrySection;