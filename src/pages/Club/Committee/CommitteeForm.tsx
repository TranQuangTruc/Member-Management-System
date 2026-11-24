import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormSection from "../../../features/Customers/FormSection/FormSection";
import { emptyBoard } from "../../../constants/initialValues";
import {
  getClubCommitteeById,
  addClubCommittee,
  updateClubCommittee,
} from "../../../services/apiClubCommittee";
import { boardTermOptions, genderOptions } from "../../../constants/options";
import type { BoardRecord, BoardValues, ClubMode } from "../../../types/typesClub";
import type { Errors } from "../../../types/typesCustomer";
import { updateClubErrors, validateBoard } from "../../../utils/club";
import { TODAY } from "../../../utils/validate/validateCommon";
import { FormFields, FormShell, type Field } from "../FormFields";
import ClubNotice from "../ClubNotice";
import { useClubs } from "../useClubs";
import styles from "../Club.module.css";

const personalFields: Field[] = [
  { name: "code", label: "Mã BĐH", placeholder: "Nhập mã ban điều hành" },
  { name: "fullName", label: "Họ và tên" },
  { name: "gender", label: "Giới tính", type: "radio", options: genderOptions },
  { name: "birthday", label: "Ngày sinh", type: "date", max: TODAY },
  { name: "phone", label: "Số điện thoại", type: "tel" },
  { name: "unit", label: "Đơn vị" },
  { name: "position", label: "Chức vụ" },
];

// Một bản JSX cho thêm, xem và cập nhật ban điều hành
const CommitteeFields = ({
  mode,
  initialValues,
  clubId,
  id,
}: {
  mode: ClubMode;
  initialValues: BoardValues;
  clubId: string;
  id?: string;
}) => {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const readOnly = mode === "view";
  const terms = values.terms
    .split(",")
    .map((term) => term.trim())
    .filter(Boolean);

  // Dùng lựa chọn nhiệm kỳ chung và giữ các giá trị đã lưu
  const termOptions = Array.from(
    new Set([...boardTermOptions.map((option) => option.label), ...terms]),
  ).map((term) => ({ label: term, value: term }));

  // Kiểm tra ô vừa nhập ngay; lỗi form trống chỉ xuất hiện khi submit
  const change = (name: string, value: string | string[]) => {
    if (readOnly) return;
    const nextValue =
      name === "terms" && Array.isArray(value) ? value.join(", ") : value;
    const nextValues = { ...values, [name]: nextValue };
    setValues(nextValues);
    const checked = validate(nextValues);
    setErrors((current) =>
      updateClubErrors(current, checked, { [name]: nextValue }),
    );
  };

  const validate = (nextValues: BoardValues = values) => {
    return validateBoard(nextValues);
  };

  const save = async () => {
    try {
      if (mode === "edit" && id) {
        await updateClubCommittee(clubId, id, values);
      } else {
        await addClubCommittee(clubId, values);
      }
      navigate(`/clubs/${clubId}/committee`);
      return undefined;
    } catch (err: any) {
      return err.message || "Lưu thông tin thất bại.";
    }
  };

  return (
    <FormShell
      title={
        mode === "view"
          ? "Chi tiết ban điều hành"
          : mode === "edit"
            ? "Chỉnh sửa ban điều hành"
            : "Thêm ban điều hành"
      }
      readOnly={readOnly}
      errors={errors}
      setErrors={setErrors}
      validate={validate}
      onClose={() => navigate(`/clubs/${clubId}/committee`)}
      onSave={save}
      saveLabel={mode === "edit" ? "Lưu" : "Thêm"}
      className={styles["board-form"]}
    >
      <div className={styles["form-columns"]}>
        <FormSection title="1. Thông tin cá nhân">
          <FormFields
            fields={personalFields}
            values={values}
            readOnly={readOnly}
            errors={errors}
            onChange={change}
          />
        </FormSection>
        <FormSection title="2. Về Câu lạc bộ">
          <FormFields
            fields={[
              { name: "clubTitle", label: "Chức danh câu lạc bộ" },
              {
                name: "terms",
                label: "Nhiệm kỳ",
                type: "select",
                multiple: true,
                options: termOptions,
                placeholder: "Chọn nhiệm kỳ (được phép chọn nhiều)",
              },
            ]}
            values={{ ...values, terms }}
            readOnly={readOnly}
            errors={errors}
            onChange={change}
          />
        </FormSection>
      </div>
    </FormShell>
  );
};

// Form quản lý Ban điều hành CLB kết nối API/MSW
const CommitteeForm = ({ mode }: { mode: ClubMode }) => {
  const { clubId = "", id } = useParams();
  const [board, setBoard] = useState<BoardRecord | null>(null);
  const [loading, setLoading] = useState(mode !== "create");
  const { clubs, loading: clubsLoading } = useClubs();

  const club = clubs.find(
    (c) =>
      c.code.toLowerCase() === clubId.toLowerCase() ||
      c.id.toLowerCase() === clubId.toLowerCase(),
  );

  useEffect(() => {
    if (mode === "create" || !id) return;
    let active = true;
    getClubCommitteeById(clubId, id)
      .then((data) => {
        if (active) setBoard(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clubId, id, mode]);

  if (clubsLoading || loading) {
    return (
      <ClubNotice
        title="Đang tải dữ liệu"
        message="Đang tải thông tin ban điều hành..."
      />
    );
  }

  if (!club || (mode !== "create" && !board)) return <ClubNotice />;

  return (
    <CommitteeFields
      key={`${clubId}-${id ?? "new"}-${mode}`}
      clubId={clubId}
      id={id}
      mode={mode}
      initialValues={board ?? emptyBoard()}
    />
  );
};

export default CommitteeForm;
