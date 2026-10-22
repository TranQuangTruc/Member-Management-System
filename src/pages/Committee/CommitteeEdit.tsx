import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Committee.css";
import Button from "../../components/Button/Button";
import CommitteeForm, { type FormErrors } from "./CommitteeForm";
import {
  getCommitteeMember,
  updateCommitteeMember,
  emptyCommitteeMemberForm as emptyForm,
  type CommitteeMemberFormState,
} from "../../data/committee.mock";

type FormState = CommitteeMemberFormState;

type FieldErrors = FormErrors;

const requiredFields: Array<keyof FormState> = [
  "loginCode",
  "fullName",
  "email",
  "position",
  "terms",
];

const requiredMessages: Record<string, string> = {
  loginCode: "Vui lòng nhập mã đăng nhập",
  fullName: "Vui lòng nhập họ và tên",
  email: "Vui lòng nhập địa chỉ email",
  position: "Vui lòng nhập chức vụ",
  terms: "Vui lòng chọn nhiệm kỳ",
};

/* Kiểm tra các trường bắt buộc trước khi lưu chỉnh sửa. */
const validate = (values: FormState): FieldErrors => {
  const nextErrors: FieldErrors = {};

  requiredFields.forEach((key) => {
    const raw = values[key];
    const isEmpty = Array.isArray(raw) ? raw.length === 0 : !raw.trim();

    if (isEmpty) {
      nextErrors[key] = requiredMessages[key];
    }
  });

  return nextErrors;
};

/* Quản lý chỉnh sửa hội viên theo ID nhưng giữ nguyên bố cục form. */
const CommitteeEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const member = getCommitteeMember(id);

  const [form, setForm] = useState<FormState>(() => member ?? emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [avatarPreview, setAvatarPreview] = useState<string>(
    () => member?.avatar ?? "",
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string>("");

  /* Giải phóng object URL khi rời trang để không rò rỉ bộ nhớ */
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = "";
      }
    };
  }, []);

  /* Xóa lỗi của trường vừa sửa để form không nhảy bố cục liên tục */
  const updateField = (key: keyof FormState, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    setErrors((prev) => {
      if (!prev[key]) return prev;

      const nextErrors = { ...prev };
      delete nextErrors[key];

      return nextErrors;
    });
  };

  /* Cập nhật ảnh xem trước và giải phóng URL cũ. */
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setErrors((prev) => ({ ...prev, avatar: "Chỉ chấp nhận tệp hình ảnh." }));
      return;
    }

    setErrors((prev) => {
      if (!prev.avatar) return prev;
      const nextErrors = { ...prev };
      delete nextErrors.avatar;
      return nextErrors;
    });

    /* Giải phóng URL cũ trước khi tạo preview mới */
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);

    previewUrlRef.current = nextUrl;
    setAvatarPreview(nextUrl);
  };

  /* Xóa ảnh xem trước và reset ô chọn file. */
  const handleAvatarRemove = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }

    setAvatarPreview("");
    setErrors((prev) => {
      if (!prev.avatar) return prev;
      const nextErrors = { ...prev };
      delete nextErrors.avatar;
      return nextErrors;
    });

    /* Reset input để người dùng chọn lại được chính file vừa xóa */
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const detailPath = `/customers/committee-members/${id}`;

  /* Hủy chỉnh sửa thì quay lại trang Member, không về trang chi tiết */
  const handleCancel = () => {
    navigate("/customers");
  };

  /* Kiểm tra form rồi cập nhật bản ghi mẫu hiện tại. */
  const handleSave = () => {
    const nextErrors = validate(form);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    if (!id || !updateCommitteeMember(id, { ...form, avatar: avatarPreview })) return;

    navigate(detailPath);
  };

  if (!member) {
    return (
      <div className="ecm">
        <div className="ecm-card ecm-card-empty">
          <h1 className="ecm-title">Chỉnh sửa ban chấp hành</h1>

          <p className="ecm-empty">
            Không tìm thấy hội viên với mã <strong>"{id}"</strong>.
          </p>

          <div className="ecm-actions">
            <Button
              text="Huỷ"
              primary={false}
              hover
              onClick={() => navigate("/customers")}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ecm">
      <div className="ecm-card">
        <h1 className="ecm-title">Chỉnh sửa ban chấp hành</h1>

        <CommitteeForm
          mode="edit"
          form={form}
          errors={errors}
          avatarPreview={avatarPreview}
          fileInputRef={fileInputRef}
          onChange={updateField}
          onAvatarChange={handleAvatarChange}
          onAvatarRemove={handleAvatarRemove}
        />

        <div className="ecm-actions">
          <Button text="Huỷ" primary={false} hover onClick={handleCancel} />

          <Button text="Lưu" hover onClick={handleSave} />
        </div>
      </div>
    </div>
  );
};

export default CommitteeEdit;
