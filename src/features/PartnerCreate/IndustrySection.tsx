import Select from "../../components/Select/Select";
import styles from "../../pages/PartnerCreate/PartnerCreate.module.css";

// TODO: Thay bằng dữ liệu ngành / lĩnh vực thực tế từ API khi có.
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

export type IndustryInfoValues = {
  industry: string | string[];
  field: string | string[];
};

type Props = {
  values: IndustryInfoValues;
  onChange: (field: keyof IndustryInfoValues, value: string | string[]) => void;
  readOnly?: boolean;
};

const IndustrySection = ({
  values,
  onChange,
  readOnly = false,
}: Props) => (
  <div
  className={`${styles.sectionCard} ${
    readOnly ? styles.industryReadOnly : ""
  }`}
>
  <div className={readOnly ? styles.readOnlySelect : ""}>
    <Select
      name="industry"
      label="Ngành"
      value={values.industry}
      onChange={(value) => onChange("industry", value)}
      placeholder="Chọn ngành"
      options={industryOptions}
      readOnly={readOnly}
    />
  </div>

  <div className={readOnly ? styles.readOnlySelect : ""}>
    <Select
      name="field"
      label="Lĩnh vực"
      value={values.field}
      onChange={(value) => onChange("field", value)}
      placeholder="Chọn lĩnh vực"
      options={fieldOptions}
      readOnly={readOnly}
    />
  </div>
</div>
);

export default IndustrySection;