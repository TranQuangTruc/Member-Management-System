
import { useContext, useEffect, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { OrganizationContext } from "./OrganizationLayout";
import CategoryForm from "../CategoryForm/CategoryForm";
import type {
  CategoryErrors,
  CategoryValues,
} from "../CategoryForm/CategoryForm";

// Xu ly them moi, xem chi tiet va chinh sua to chuc
function OrganizationForm({
  mode,
}: {
  mode: "create" | "detail" | "edit";
}) {
  const navigate = useNavigate();
  const { organizationId } = useParams();
  const organizationContext = useContext(OrganizationContext);

  if (!organizationContext) {
    throw new Error(
      "OrganizationForm phai nam trong OrganizationLayout"
    );
  }

  const { organizations, setOrganizations } = organizationContext;
  const currentOrganization = organizations.find(
    (item) => item.id === organizationId
  );

  const [values, setValues] = useState<CategoryValues>({
    code: "",
    name: "",
    description: "",
  });
  const [errors, setErrors] = useState<CategoryErrors>({});

  // Nap du lieu khi mo trang chi tiet hoac chinh sua
  useEffect(() => {
    if (mode !== "create" && currentOrganization) {
      setValues({
        code: currentOrganization.code,
        name: currentOrganization.name,
        description: currentOrganization.description,
      });
    }
  }, [mode, currentOrganization]);

  // Cap nhat mot truong trong form
  function handleChange(
    field: keyof CategoryValues,
    value: string
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  // Xu ly luu thong tin to chuc
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: CategoryErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Vui lòng nhập tên tổ chức";
    }

    if (!values.code.trim()) {
      nextErrors.code = "Vui lòng nhập mã tổ chức";
    }

    const duplicateCode = organizations.some(
      (item) =>
        item.code.trim().toLowerCase() ===
          values.code.trim().toLowerCase() &&
        item.id !== organizationId
    );

    if (values.code.trim() && duplicateCode) {
      nextErrors.code = "Mã tổ chức đã tồn tại";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (mode === "edit" && currentOrganization) {
      setOrganizations((previous) =>
        previous.map((item) =>
          item.id === currentOrganization.id
            ? { ...item, ...values }
            : item
        )
      );
    } else if (mode === "create") {
      const newOrganization = {
        id: crypto.randomUUID(),
        ...values,
      };

      setOrganizations((previous) => [
        ...previous,
        newOrganization,
      ]);
    }

    navigate("/6");
  }

  // Xu ly phim Enter de chuyen den truong tiep theo
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter") {
      return;
    }

    const target = event.target as HTMLElement;

    if (target.tagName === "TEXTAREA") {
      return;
    }

    if (target.tagName === "INPUT") {
      event.preventDefault();

      const inputs = Array.from(
        event.currentTarget.querySelectorAll<HTMLInputElement>(
          "input:not([readonly])"
        )
      );

      const currentIndex = inputs.indexOf(
        target as HTMLInputElement
      );

      if (currentIndex >= 0 && currentIndex < inputs.length - 1) {
        inputs[currentIndex + 1].focus();
      } else if (currentIndex === inputs.length - 1) {
        event.currentTarget.requestSubmit();
      }
    }
  }

  // Quay lai danh sach to chuc
  function handleCancel() {
    navigate("/6");
  }

  // Chuyen tu chi tiet sang chinh sua
  function handleEdit() {
    navigate(`/6/${organizationId}/edit`);
  }

  if (mode !== "create" && !currentOrganization) {
    return <p>Không tìm thấy tổ chức.</p>;
  }

  const title =
    mode === "create"
      ? "Thêm mới tổ chức"
      : mode === "edit"
        ? "Chỉnh sửa tổ chức"
        : "Chi tiết tổ chức";

  return (
    <CategoryForm
      mode={mode}
      title={title}
      itemName="tổ chức"
      values={values}
      errors={errors}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      onEdit={handleEdit}
      onKeyDown={handleKeyDown}
    />
  );
}

export default OrganizationForm;
